import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { chromium } from "playwright";
import { getCurrentUser } from "@/lib/auth";
import fs from "fs";
import path from "path";

// Helper to parse prompt steps
function parsePromptLine(line: string) {
  const parts = line.split(/\s+/);
  const command = parts[0].toLowerCase();
  const rest = line.substring(parts[0].length).trim();
  
  if (command === 'type' || command === 'fill') {
    const quoteMatch = rest.match(/(.+?)\s+["'](.+?)["']/);
    if (quoteMatch) {
      return { command: 'type', selector: quoteMatch[1].trim(), text: quoteMatch[2] };
    }
    const spaceIndex = rest.indexOf(' ');
    if (spaceIndex !== -1) {
      return { command: 'type', selector: rest.substring(0, spaceIndex).trim(), text: rest.substring(spaceIndex + 1).trim() };
    }
  }
  
  if (command === 'click') {
    return { command: 'click', selector: rest };
  }
  
  if (command === 'open' || command === 'goto') {
    return { command: 'goto', url: rest };
  }
  
  if (command === 'wait' || command === 'sleep') {
    return { command: 'wait', ms: parseInt(rest, 10) || 1000 };
  }
  
  if (command === 'assert-url' || command === 'asserturl') {
    return { command: 'assert-url', value: rest };
  }

  if (command === 'assert-text' || command === 'asserttext') {
    const cleanText = rest.replace(/^["']|["']$/g, '');
    return { command: 'assert-text', value: cleanText };
  }

  if (command === 'assert-visible' || command === 'assertvisible') {
    return { command: 'assert-visible', selector: rest };
  }
  
  return { command: 'unknown', text: line };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const testCaseId = searchParams.get("id");
  const headed = searchParams.get("headed") === "true";

  if (!testCaseId) {
    return new Response("Missing test case ID", { status: 400 });
  }

  const testCase = await db.testCase.findUnique({
    where: { id: testCaseId },
  });

  if (!testCase) {
    return new Response("Test case not found", { status: 404 });
  }

  const user = await getCurrentUser();
  const userId = user?.id || null;

  // Create test run record in DB
  const run = await db.testRun.create({
    data: {
      testCaseId: testCaseId,
      status: "RUNNING",
      logs: "Initializing execution environment...\n",
      steps: [],
      userId: userId,
    },
  });

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (event: string, data: any) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      sendEvent("init", { runId: run.id });

      let browser: any = null;
      let logs = "Starting test run...\n";
      const steps: any[] = [];
      let finalStatus = "PASSED";
      const startTime = Date.now();
      let stepIndex = 0;

      const log = (msg: string) => {
        const timestamp = new Date().toLocaleTimeString();
        const formatted = `[${timestamp}] ${msg}\n`;
        logs += formatted;
        sendEvent("log", { message: formatted });
      };

      if (process.env.VERCEL) {
        log("[Error] Browser automation is not supported in Vercel Serverless Functions.");
        log("Reason: Vercel's serverless environment lacks the required Chromium browser binaries and has a read-only filesystem (preventing screenshots).");
        log("Solution: Run PromptQA locally (npm run dev) or deploy to a persistent host (Render, Railway, Fly.io, or any Node.js VPS) to execute test runs.");
        
        await db.testRun.update({
          where: { id: run.id },
          data: {
            status: "FAILED",
            logs: logs + "\nFailed: Vercel environment limitations.",
            duration: 0,
            steps: [],
          },
        });
        sendEvent("done", {
          status: "FAILED",
          duration: 0,
          logs,
          steps: [],
        });
        controller.close();
        return;
      }

      const runScreenshotsDir = path.join(process.cwd(), "public", "screenshots", "runs", run.id);
      fs.mkdirSync(runScreenshotsDir, { recursive: true });

      const takeScreenshot = async (page: any, description: string) => {
        try {
          const relativePath = `/screenshots/runs/${run.id}/step-${stepIndex}.png`;
          const absolutePath = path.join(runScreenshotsDir, `step-${stepIndex}.png`);
          await page.screenshot({ path: absolutePath, type: "png" });
          stepIndex++;
          return relativePath;
        } catch (e: any) {
          log(`Warning: Failed to capture screenshot: ${e.message}`);
          return undefined;
        }
      };

      try {
        log(`Launching Playwright Chromium (${headed ? "Headed" : "Headless"})...`);
        browser = await chromium.launch({
          headless: !headed,
          args: headed ? [] : ["--no-sandbox", "--disable-setuid-sandbox"],
        });

        const context = await browser.newContext({
          viewport: { width: 1280, height: 720 },
        });
        const page = await context.newPage();

        log("Browser context initialized successfully.");

        if (testCase.mode === "PROMPT") {
          const lines = testCase.content
            .split("\n")
            .map((line) => line.trim())
            .filter((line) => line.length > 0 && !line.startsWith("#"));

          log(`Parsed ${lines.length} steps to execute.`);

          for (const line of lines) {
            const parsed = parsePromptLine(line);
            const stepDesc = `Step ${steps.length + 1}: ${line}`;
            log(`Executing: "${line}"`);

            const currentStep: any = {
              id: steps.length.toString(),
              description: line,
              status: "RUNNING",
            };
            steps.push(currentStep);
            sendEvent("steps", { steps });

            try {
              if (parsed.command === "goto") {
                await page.goto(parsed.url!, { waitUntil: "networkidle" });
              } else if (parsed.command === "click") {
                await page.click(parsed.selector!);
              } else if (parsed.command === "type") {
                await page.fill(parsed.selector!, parsed.text!);
              } else if (parsed.command === "wait") {
                await page.waitForTimeout(parsed.ms!);
              } else if (parsed.command === "assert-url") {
                const currentUrl = page.url();
                if (!currentUrl.includes(parsed.value!)) {
                  throw new Error(`URL assertion failed. Expected page to contain: "${parsed.value}", got "${currentUrl}"`);
                }
              } else if (parsed.command === "assert-text") {
                const bodyText = await page.textContent("body");
                if (!bodyText?.includes(parsed.value!)) {
                  throw new Error(`Text assertion failed. Page does not contain text: "${parsed.value}"`);
                }
              } else if (parsed.command === "assert-visible") {
                const isVisible = await page.isVisible(parsed.selector!);
                if (!isVisible) {
                  throw new Error(`Visibility assertion failed. Selector "${parsed.selector}" is not visible.`);
                }
              } else {
                throw new Error(`Unknown instruction command: "${parsed.command}"`);
              }

              // Take screenshot after successful step
              // Wait 500ms to allow animations or lazy loads to settle
              await page.waitForTimeout(400);
              const screenshotUrl = await takeScreenshot(page, stepDesc);

              currentStep.status = "PASSED";
              currentStep.screenshotUrl = screenshotUrl;
              sendEvent("steps", { steps });
              log(`Success: "${line}"`);
            } catch (stepErr: any) {
              finalStatus = "FAILED";
              currentStep.status = "FAILED";
              currentStep.error = stepErr.message;
              
              // Try to capture error screenshot
              const screenshotUrl = await takeScreenshot(page, `Error on: ${line}`);
              currentStep.screenshotUrl = screenshotUrl;
              
              sendEvent("steps", { steps });
              log(`Error executing step: ${stepErr.message}`);
              break; // Stop execution on failure
            }
          }
        } else {
          // SCRIPT MODE execution
          log("Starting script mode execution...");

          // Set up steps handler to record steps inside the evaluation
          const runAction = async (name: string, details: string, execute: () => Promise<any>) => {
            const stepDesc = `Action: ${details}`;
            log(stepDesc);

            const currentStep: any = {
              id: steps.length.toString(),
              description: details,
              status: "RUNNING",
            };
            steps.push(currentStep);
            sendEvent("steps", { steps });

            try {
              const res = await execute();
              await page.waitForTimeout(400);
              const screenshotUrl = await takeScreenshot(page, details);

              currentStep.status = "PASSED";
              currentStep.screenshotUrl = screenshotUrl;
              sendEvent("steps", { steps });
              return res;
            } catch (err: any) {
              finalStatus = "FAILED";
              currentStep.status = "FAILED";
              currentStep.error = err.message;
              const screenshotUrl = await takeScreenshot(page, `Error: ${details}`);
              currentStep.screenshotUrl = screenshotUrl;
              sendEvent("steps", { steps });
              log(`Error during: ${details} - ${err.message}`);
              throw err; // throw to abort script
            }
          };

          // Wrap page object
          const wrapPlaywrightObject = (obj: any, onAction: any): any => {
            return new Proxy(obj, {
              get(target, prop, receiver) {
                const val = Reflect.get(target, prop, receiver);
                if (typeof val === "function") {
                  const actionMethods = ["goto", "fill", "click", "type", "press", "hover", "selectOption", "check", "uncheck", "reload", "goBack", "goForward", "waitForTimeout"];
                  if (actionMethods.includes(prop as string)) {
                    return async function (...args: any[]) {
                      const details = `page.${prop as string}(${args.map(a => typeof a === "string" ? `'${a}'` : JSON.stringify(a)).join(", ")})`;
                      return await onAction(prop as string, details, () => val.apply(target, args));
                    };
                  }
                  if (prop === "locator" || prop === "getByRole" || prop === "getByText" || prop === "getByLabel" || prop === "getByPlaceholder" || prop === "getByTestId") {
                    return function (...args: any[]) {
                      const locator = val.apply(target, args);
                      const selectorDesc = `page.${prop as string}(${args.map(a => JSON.stringify(a)).join(", ")})`;
                      return wrapLocator(locator, selectorDesc, onAction);
                    };
                  }
                }
                return val;
              },
            });
          };

          const wrapLocator = (locator: any, selectorDesc: string, onAction: any): any => {
            return new Proxy(locator, {
              get(target, prop, receiver) {
                const val = Reflect.get(target, prop, receiver);
                if (typeof val === "function") {
                  const actionMethods = ["fill", "click", "type", "press", "hover", "selectOption", "check", "uncheck", "clear"];
                  if (actionMethods.includes(prop as string)) {
                    return async function (...args: any[]) {
                      const details = `${selectorDesc}.${prop as string}(${args.map(a => typeof a === "string" ? `'${a}'` : JSON.stringify(a)).join(", ")})`;
                      return await onAction(prop as string, details, () => val.apply(target, args));
                    };
                  }
                }
                return val;
              },
            });
          };

          const proxiedPage = wrapPlaywrightObject(page, runAction);

          // Evaluate the script code
          try {
            const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
            // Provide a few global assertion libraries or variables if needed
            const scriptFunc = new AsyncFunction("page", "chromium", "context", "browser", testCase.content);
            await scriptFunc(proxiedPage, chromium, context, browser);
            log("Script executed completely and successfully.");
          } catch (scriptErr: any) {
            finalStatus = "FAILED";
            log(`Script failed during execution: ${scriptErr.message}`);
          }
        }

        // Close page
        await page.close();
      } catch (err: any) {
        finalStatus = "FAILED";
        log(`Fatal Run Error: ${err.message}`);
      } finally {
        if (browser) {
          log("Closing browser session...");
          await browser.close();
        }

        const duration = Date.now() - startTime;
        log(`Run completed. Status: ${finalStatus}. Duration: ${duration}ms.`);

        // Save execution details back to DB
        await db.testRun.update({
          where: { id: run.id },
          data: {
            status: finalStatus,
            logs: logs,
            duration: duration,
            steps: steps as any,
          },
        });

        sendEvent("done", {
          status: finalStatus,
          duration,
          logs,
          steps,
        });

        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
