# Web-Palooca

**Browser-based OLAP reporting and report designer with write-back support.**

Web-Palooca is a React-based web application for designing, exploring, and editing multidimensional OLAP reports directly in a browser.

This repository contains the frontend implementation. The Java-based backend is already implemented and is currently being prepared for publication in a separate repository.

## Key Features

- Browser-based OLAP report designer.
- Multidimensional data exploration.
- Interactive reports with drill-down capabilities.
- Configurable dimensions and measures.
- Editable report cells with write-back support.
- Management of multiple OLAP connections.
- Support for both read-only and write-back-enabled connections.
- Separation of analytical data and user-entered values.

## Video Demonstration — Write-back in Action

Web-Palooca allows users to modify multidimensional
reports without changing the original analytical data
stored in ClickHouse.

The demonstration shows three independent connections:

- ClickHouse with write-back: Store Cost = 44247
- Original ClickHouse data: Store Cost = 44248
- PostgreSQL write-back storage: Store Cost = 1

**44247 + 1 = 44248**

The original analytical data remains unchanged,
while user-entered adjustments are stored separately
and dynamically combined with the original data.

[![Watch Write-back in Action](https://img.youtube.com/vi/uv7cA4-xz28/0.jpg)](https://youtu.be/uv7cA4-xz28)
**For the best viewing experience, select 1080p
(Full HD) and switch to full-screen mode.**

[▶ Watch Write-back in Action](https://github.com/user-attachments/assets/1f54e0b8-5375-4640-9b35-3680c78f6524)

## Screenshots

### Connection Management

![Connection Management](docs/images/connections.png)

### Report Designer

![Report Designer](docs/images/report-designer.png)

### Interactive Report with Write-back
- Cell in editing:
![Interactive Report](docs/images/cell_in_editing.png)
- Save changes:
  ![Interactive Report](docs/images/cell_after_editing.png)
### Connection Management

Manage OLAP connections, including connections with dedicated write-back storage.

### Report Designer

Design multidimensional reports using a visual interface.

### Interactive Reports

Explore analytical data and edit report values directly in the browser.
![cell in editing](docs/images/cell_in_editing.png)

### Write-back in Action

The following screenshots demonstrate how write-back values
are combined with the original analytical data:
- **Write-back-enabled connection:** Store Cost = 414201
![Write-back-enabled connection](docs/images/report_t2.png) 

- **Original analytical connection:** Store Cost = 414200
![Original analytical connection](docs/images/report_t1.png) 


- **Direct write-back connection:** Store Cost = 1
![Original analytical connection](docs/images/report_w1.png)
 **t2 = t1 + w1** => 
414200 + 1 = 414201

The original analytical data remains unchanged.
## Architecture

Web-Palooca separates the presentation layer, OLAP processing,
analytical storage, and write-back storage.

```mermaid
flowchart TD
    A["Web-Palooca Frontend<br/>React · TypeScript · Vite"]
    B["REST API<br/>Java · Spring Boot"]
    C["Mondrian OLAP Engine"]
    D["ClickHouse<br/>Analytical Data"]
    E["PostgreSQL<br/>Write-back Data"]

    A <--> B
    B <--> C
    C <--> D
    C <--> E

    style A fill:#e0f2fe,stroke:#0284c7,color:#075985
    style B fill:#dcfce7,stroke:#16a34a,color:#14532d
    style C fill:#f3e8ff,stroke:#9333ea,color:#581c87
    style D fill:#fef3c7,stroke:#d97706,color:#78350f
    style E fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
```

The backend is already implemented and is currently being
prepared for publication in a separate repository.

The main analytical cube is backed by ClickHouse, while PostgreSQL provides persistent storage for user-entered values through a separate write-back layer.

This approach enables interactive data editing without directly modifying the underlying analytical data.

## Technology Stack

### Frontend

- React
- TypeScript
- Mantine UI
- Vite
- React Data Grid
- React Tree Select
- dnd-kit
- Tabler Icons

### Backend

- Java
- Spring Boot
- Mondrian OLAP Engine
- ClickHouse
- PostgreSQL

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

A running backend instance is required for full application functionality.

## Project Status

The frontend is available in this repository.

The backend is currently being prepared for public release and will be published separately, together with configuration and deployment instructions.
