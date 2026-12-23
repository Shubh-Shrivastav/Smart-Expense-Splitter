# Replacing MongoDB with MySQL

I have successfully replaced the MongoDB (`mongoose`) architecture in your backend with MySQL using `sequelize`!

## What Changed

- **Packages**: Uninstalled `mongoose` and installed `mysql2` and `sequelize`.
- **Configuration**: Added MySQL credentials variables inside the backend `.env` files and `config/database.js` connection logic.
- **Models**: Migrated `models/BillRecord.js` from a Mongoose Schema to a strongly-typed Sequelize Model definition with appropriate SQL columns.
- **Routes**: Rewrote the API paths in `routes/bill.js` (including Upload, Split, and History) to execute `.findAll`, `.create`, and `.update` native to Sequelize.
- **Server Startup**: Your application will now execute `sequelize.sync()` on initial launch to verify the connection and securely create the `BillRecords` table if it doesn't already exist.

## Verification Checklist

> [!CAUTION]
> Before you run the backend using `npm start` or `npm run dev`, you need to:
> 1. Ensure your local **MySQL Server is running** on default port 3306.
> 2. Create the Database by opening your MySQL client (like Workbench or CLI) and running: `CREATE DATABASE smart_expense_splitter;` (or update `.env` if you used a different name).

Upload an image and you will see the extraction result persisted properly into MySQL Database!
