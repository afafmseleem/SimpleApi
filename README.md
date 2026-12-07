# SimpleApi

ASP.NET Core Web API (.NET 10) + EF Core + SQL Server (LocalDB).

## Structure

```
Core/                 Contracts and models — depends on nothing
├── Entities/         Product   (database table)
├── DTOs/Products/    ProductDto, CreateProductDto, UpdateProductDto
└── Interfaces/
    ├── Repository/   IProductRepository
    └── Service/      IProductService

Repository/           Data access          → Core
├── Configurations/   ProductConfiguration   (table mapping + seed data)
├── Migrations/
├── Repositories/     ProductRepository
├── SimpleApiDbContext.cs
└── DependencyInjection.cs   AddPersistence(): DbContext + repositories

Service/              Business logic       → Core
└── Services/         ProductService

API/                  HTTP                 → Core, Repository, Service
├── Controllers/      ProductsController
├── Program.cs        DI + Swagger + pipeline
└── appsettings.json  Connection string
```

Service never references Repository: it only sees the interfaces in Core, and API wires the two together.

## Run

```bash
dotnet tool restore
dotnet ef database update --project Repository --startup-project API
dotnet run --project API
```

Swagger: http://localhost:5294/swagger

## Frontend (Angular 22)

The Angular app is in `client/`. It needs Node.js 22.22+ or 24.15+ (or 26+). Start the API first, then in a second terminal:

```bash
cd client
npm install      # first time only
npx ng serve
```

Open http://localhost:4200. Calls to `/api/...` are forwarded to the API on port 5294 by `client/proxy.conf.json`, so the API needs no CORS setup.

## Endpoints

| Method | Route               |
|--------|---------------------|
| GET    | /api/products       |
| GET    | /api/products/{id}  |
| POST   | /api/products       |
| PUT    | /api/products/{id}  |
| DELETE | /api/products/{id}  |

## Add a new migration

```bash
dotnet ef migrations add <Name> --project Repository --startup-project API --output-dir Migrations
dotnet ef database update --project Repository --startup-project API
```

Connection string is in `API/appsettings.json` (`DefaultConnection`).
