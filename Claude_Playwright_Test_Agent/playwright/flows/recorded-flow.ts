import { expect, type Page } from "@playwright/test";

/**
 * Parameterized from playwright/recordings/recorded.spec.ts (raw recording preserved there).
 * Site: https://demowebshop.tricentis.com/  (recorded for Microsoft Edge via Chromium Codegen)
 * Flow: Register a new customer account.
 *
 * Payload fields:
 *   - gender    (string, optional): "Male" or "Female". Default "Male" (as recorded).
 *   - firstName (string, required)
 *   - lastName  (string, required)
 *   - email     (string, required): must be unique for a successful registration.
 * Secrets:
 *   - Password (and confirm password) is read from the TEST_PASSWORD environment variable;
 *     never store it in the workbook.
 * expectedResult:
 *   - Contains "exist" / "duplicate"            => expect "The specified email already exists".
 *   - Contains "fail" / "error" / "invalid"     => expect registration NOT to complete
 *                                                  (stays on the register page with an error).
 *   - Anything else                             => expect "Your registration completed".
 */
export async function runRecordedFlow(
  page: Page,
  payload: Record<string, unknown>,
  expectedResult: string,
): Promise<string | void> {
  const gender = String(payload.gender ?? "Male").trim();
  const firstName = String(payload.firstName ?? "").trim();
  const lastName = String(payload.lastName ?? "").trim();
  const email = String(payload.email ?? "").trim();

  if (!/^(male|female)$/i.test(gender)) {
    throw new Error(`Payload 'gender' must be "Male" or "Female" (got "${gender}").`);
  }
  if (!firstName) throw new Error("Dataset payload is missing the required 'firstName' field.");
  if (!lastName) throw new Error("Dataset payload is missing the required 'lastName' field.");
  if (!email) throw new Error("Dataset payload is missing the required 'email' field.");

  const password = process.env.TEST_PASSWORD;
  if (!password) throw new Error("Set the TEST_PASSWORD environment variable before running.");

  const exp = expectedResult ?? "";
  const expectDuplicate = /exist|duplicate/i.test(exp);
  const expectFailure = expectDuplicate || /fail|error|invalid/i.test(exp);

  await page.goto("https://demowebshop.tricentis.com/");
  await page.getByRole("link", { name: "Register" }).click();
  await expect(page, "Register page should open").toHaveURL(/\/register/i);

  const genderLabel = gender[0].toUpperCase() + gender.slice(1).toLowerCase();
  await page.getByRole("radio", { name: genderLabel, exact: true }).check();
  await page.getByRole("textbox", { name: "First name:" }).fill(firstName);
  await page.getByRole("textbox", { name: "Last name:" }).fill(lastName);
  await page.getByRole("textbox", { name: "Email:" }).fill(email);
  await page.getByRole("textbox", { name: "Password:", exact: true }).fill(password);
  await page.getByRole("textbox", { name: "Confirm password:" }).fill(password);
  await page.getByRole("button", { name: "Register" }).click();

  const completed = page.getByText("Your registration completed", { exact: false });
  const duplicate = page.getByText("The specified email already exists", { exact: false });

  if (expectDuplicate) {
    await expect(duplicate, "Expected the duplicate-email error").toBeVisible();
    return "Duplicate email error shown";
  }
  if (expectFailure) {
    await expect(completed, "Registration completed but a failure was expected").toBeHidden();
    await expect(page, "Expected to remain on the register page").toHaveURL(/\/register/i);
    return "Registration rejected (stayed on register page)";
  }

  await expect(duplicate, "Email already exists — use a unique email").toBeHidden();
  await expect(completed, "Expected 'Your registration completed'").toBeVisible();
  await expect(page.getByRole("link", { name: email, exact: true }), "Expected new account email in header").toBeVisible();
  return `Registered ${email}`;
}
