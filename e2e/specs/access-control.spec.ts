import { test, expect } from "../fixtures";

// El panel web es administrativo: guardia, profesor, estudiante y visitante usan la app móvil.
// Requiere E2E_GUARD_EMAIL y E2E_GUARD_PASSWORD (cuenta de guardia de la BD de QA).
test.describe("Acceso al panel por rol", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("CP-08 un guardia NO obtiene sesión en el panel web", async ({ page, loginPage }) => {
    // Arrange
    const email = process.env.E2E_GUARD_EMAIL;
    const password = process.env.E2E_GUARD_PASSWORD;
    test.skip(!email || !password, "Define E2E_GUARD_EMAIL y E2E_GUARD_PASSWORD para esta prueba");
    await loginPage.goto();

    // Act
    await loginPage.login(email!, password!);

    // Assert
    await expect(loginPage.errorAlert).toContainText(/solo para administraci[oó]n/i, { timeout: 15_000 });
    await expect(page).toHaveURL(/\/login/);
  });

  test("CP-09 sin sesión, una ruta privada redirige al login", async ({ page }) => {
    // Act
    await page.goto("/users");

    // Assert
    await expect(page).toHaveURL(/\/login/);
  });
});
