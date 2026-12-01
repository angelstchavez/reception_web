import { test, expect } from "../fixtures";

test.describe("Gestión de usuarios (admin)", () => {
  test("CP-06 admin ve la lista de usuarios", async ({ usersPage }) => {
    // Arrange
    await usersPage.goto();

    // Assert
    await expect(usersPage.heading).toBeVisible();
    await expect(usersPage.table).toBeVisible({ timeout: 15_000 });
    await expect(usersPage.rows.first()).toBeVisible({ timeout: 15_000 });
  });

  test("CP-07 admin filtra usuarios por búsqueda", async ({ usersPage }) => {
    // Arrange
    await usersPage.goto();
    await expect(usersPage.table).toBeVisible({ timeout: 15_000 });

    // Act — búsqueda que NO debe coincidir con ningún usuario
    await usersPage.search("zzz-no-existe-zzz");

    // Assert — la tabla muestra el placeholder de "sin resultados"
    await expect(usersPage.table).toContainText(
      /no hay usuarios que coincidan/i,
      { timeout: 10_000 },
    );
  });
});
