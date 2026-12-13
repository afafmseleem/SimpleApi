# SimpleApi

```
backend/    ASP.NET Core Web API (.NET 10) + EF Core + SQL Server (LocalDB)
frontend/   Angular 22 app that calls the API
```

## Backend

### Structure

```
backend/
├── Core/                 Contracts and models — depends on nothing
│   ├── Entities/         Product, Category   (database tables)
│   ├── DTOs/             Products/, Categories/
│   └── Interfaces/
│       ├── Repository/   IProductRepository, ICategoryRepository
│       └── Service/      IProductService, ICategoryService
│
├── Repository/           Data access          → Core
│   ├── Configurations/   Table mapping + seed data
│   ├── Migrations/
│   ├── Repositories/     ProductRepository, CategoryRepository
│   ├── SimpleApiDbContext.cs
│   └── DependencyInjection.cs   AddPersistence(): DbContext + repositories
│
├── Service/              Business logic       → Core
│   └── Services/         ProductService, CategoryService
│
├── API/                  HTTP                 → Core, Repository, Service
│   ├── Controllers/      ProductsController, CategoriesController
│   ├── Program.cs        DI + Swagger + pipeline
│   └── appsettings.json  Connection string
│
├── SimpleApi.slnx
└── dotnet-tools.json     dotnet-ef tool
```

Service never references Repository: it only sees the interfaces in Core, and API wires the two together.

### Run

Run these from the `backend/` folder:

```bash
cd backend
dotnet tool restore
dotnet ef database update --project Repository --startup-project API
dotnet run --project API
```

Swagger: http://localhost:5294/swagger

### Endpoints

| Method | Route                 |
|--------|-----------------------|
| GET    | /api/products         |
| GET    | /api/products/{id}    |
| POST   | /api/products         |
| PUT    | /api/products/{id}    |
| DELETE | /api/products/{id}    |
| GET    | /api/categories       |
| GET    | /api/categories/{id}  |
| POST   | /api/categories       |
| PUT    | /api/categories/{id}  |
| DELETE | /api/categories/{id}  |

### Add a new migration

From the `backend/` folder:

```bash
dotnet ef migrations add <Name> --project Repository --startup-project API
dotnet ef database update --project Repository --startup-project API
```

Connection string is in `backend/API/appsettings.json` (`DefaultConnection`).

## Frontend

Angular 22. Needs Node.js 22.22+ or 24.15+ (or 26+). Start the API first, then in a second terminal:

```bash
cd frontend
npm install      # first time only
npx ng serve
```

Open http://localhost:4200. Calls to `/api/...` are forwarded to the API on port 5294 by `frontend/proxy.conf.json`, so the API needs no CORS setup.
