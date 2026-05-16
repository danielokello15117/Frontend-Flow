import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import dashboardRouter from "./dashboard";
import productsRouter from "./products";
import customersRouter from "./customers";
import leadsRouter from "./leads";
import suppliersRouter from "./suppliers";
import ordersRouter from "./orders";
import invoicesRouter from "./invoices";
import inventoryRouter from "./inventory";
import learningRouter from "./learning";
import meetingsRouter from "./meetings";
import supplyChainRouter from "./supply-chain";
import accountingRouter from "./accounting";
import tenantsRouter from "./tenants";
import automationsRouter from "./automations";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/dashboard", dashboardRouter);
router.use("/products", productsRouter);
router.use("/customers", customersRouter);
router.use("/leads", leadsRouter);
router.use("/suppliers", suppliersRouter);
router.use("/orders", ordersRouter);
router.use("/invoices", invoicesRouter);
router.use("/inventory", inventoryRouter);
router.use("/courses", learningRouter);
router.use("/meetings", meetingsRouter);
router.use("/supply-chain", supplyChainRouter);
router.use("/accounts", accountingRouter);
router.use("/accounting", accountingRouter);
router.use("/tenants", tenantsRouter);
router.use("/automations", automationsRouter);

export default router;
