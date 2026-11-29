
jest.mock("../../models/cart", () => ({
  create: jest.fn(),
  findByPk: jest.fn(),
}));

jest.mock("../../models/cartItem", () => ({
  findOne: jest.fn(),
  findAll: jest.fn(),
  create: jest.fn(),
  findByPk: jest.fn(),
}));

jest.mock("../../models/product", () => ({
  findByPk: jest.fn(),
}));

const fc = require("fast-check");
const CartService = require("../../services/cartService");
const Product = require("../../models/product");
const CartItem = require("../../models/cartItem");

describe("Pruebas de propiedad - addItemToCart", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("[PROPIEDAD] debe rechazar todas las cantidades que no sean enteros positivos", async () => {
    const cantidadesInvalidas = fc.oneof(
      fc.integer({ min: -1000, max: 0 }),
      fc
        .double({ min: -1000, max: 1000 })
        .filter((cantidad) => !Number.isInteger(cantidad)),
      fc.string(),
      fc.constant(NaN),
      fc.constant(Infinity),
    );

    let primerInsumo;
    let tipoPrimerInsumo;

    await fc.assert(
      fc.asyncProperty(cantidadesInvalidas, async (quantity) => {
        if (primerInsumo === undefined) {
          primerInsumo = String(quantity);
          tipoPrimerInsumo = typeof quantity;
        }

        await expect(
          CartService.addItemToCart(1, 1, quantity),
        ).rejects.toThrow("Quantity must be a positive integer");

        expect(Product.findByPk).not.toHaveBeenCalled();
        expect(CartItem.findOne).not.toHaveBeenCalled();
        expect(CartItem.create).not.toHaveBeenCalled();
      }),
      { numRuns: 100 },
    );

    console.log("Cantidad de entradas: 100");
    console.log("Insumo concreto:", primerInsumo);
    console.log("Tipo de insumo:", tipoPrimerInsumo);
  });
});
