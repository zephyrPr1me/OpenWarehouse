# Warehouse System

A Django REST API that calculates raw material requirements and warehouse allocations for product orders.

Given a list of products and quantities, it resolves which warehouse batches cover the required materials and returns a per-product breakdown with warehouse IDs, amounts, and unit prices. Batches are consumed in insertion order (oldest stock first). Shortfalls are included in the response with `warehouse_id: null`.

## Stack

- Python 3.15, Django 6.1.4, Django REST Framework 3.18.3
- drf-spectacular 0.30+ for OpenAPI 3 schema generation
- SQLite (development)

## Setup

```bash
# Install dependencies
uv sync

# Apply migrations
uv run manage.py migrate

# Start the development server
uv run manage.py runserver
```

The landing page is at `http://localhost:8000/`.

## API

### `POST /api/view/`

**Request body** — a JSON array of product orders:

```json
[
  { "product_code": "000001", "quantity": 2 },
  { "product_code": "000002", "quantity": 1 }
]
```

| Field          | Type   | Description                              |
|----------------|--------|------------------------------------------|
| `product_code` | string | Exactly 6 characters. Must match a product in the database. |
| `quantity`     | number | Number of product units to produce.      |

**Response** — HTTP 200 with a `result` array:

```json
{
  "result": [
    {
      "product_name": "Widget A",
      "product_qty": 2,
      "product_materials": [
        { "warehouse_id": 1, "material_name": "Steel", "qty": "6.00", "price": 120 },
        { "warehouse_id": null, "material_name": "Rubber", "qty": "2.00", "price": null }
      ]
    }
  ]
}
```

`warehouse_id: null` and `price: null` indicate a shortfall — the material exists in the BOM but stock was insufficient. Products not found in the database are silently skipped.

**Errors:**

| Status | Condition |
|--------|-----------|
| 400    | Body is not an array |
| 400    | `product_code` is missing or not exactly 6 characters |

### Other routes

| Route | Description |
|-------|-------------|
| `GET /` | Landing page with interactive try-it panel |
| `GET /api/swagger/` | Swagger UI |
| `GET /api/schema/` | Raw OpenAPI 3 schema |
| `GET /admin/` | Django admin |

## Data model

- **Product** — `product_name`, `product_code` (6-char unique key)
- **Material** — `material_name`
- **ProductMaterial** — links a product to a material with a `quantity` per unit
- **Warehouse** — links a material to a stock batch with `remainder` and `price`

## License

MIT
