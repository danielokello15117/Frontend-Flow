--
-- PostgreSQL database dump
--

\restrict YpNcDmhmuJS7cVbimWwPB31hIFgCdkt9VecPYt2mBVJAgpEGcBPyfeT2P5hcZFs

-- Dumped from database version 16.12 (7bcf9ab)
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: accounts; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.accounts (
    id integer NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    type text NOT NULL,
    balance numeric(14,2) DEFAULT '0'::numeric NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    description text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.accounts OWNER TO neondb_owner;

--
-- Name: accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.accounts_id_seq OWNER TO neondb_owner;

--
-- Name: accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.accounts_id_seq OWNED BY public.accounts.id;


--
-- Name: activities; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.activities (
    id integer NOT NULL,
    type text NOT NULL,
    description text NOT NULL,
    entity_type text,
    entity_id integer,
    "user" text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.activities OWNER TO neondb_owner;

--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activities_id_seq OWNER TO neondb_owner;

--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: automations; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.automations (
    id integer NOT NULL,
    name text NOT NULL,
    description text,
    trigger text NOT NULL,
    action text NOT NULL,
    conditions jsonb DEFAULT '{}'::jsonb,
    is_active boolean DEFAULT true NOT NULL,
    run_count integer DEFAULT 0 NOT NULL,
    last_run_at text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.automations OWNER TO neondb_owner;

--
-- Name: automations_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.automations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.automations_id_seq OWNER TO neondb_owner;

--
-- Name: automations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.automations_id_seq OWNED BY public.automations.id;


--
-- Name: courses; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.courses (
    id integer NOT NULL,
    title text NOT NULL,
    description text,
    category text NOT NULL,
    level text DEFAULT 'beginner'::text NOT NULL,
    status text DEFAULT 'published'::text NOT NULL,
    duration integer DEFAULT 60 NOT NULL,
    instructor text,
    enrolled_count integer DEFAULT 0 NOT NULL,
    completed_count integer DEFAULT 0 NOT NULL,
    thumbnail_url text,
    tags jsonb DEFAULT '[]'::jsonb,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.courses OWNER TO neondb_owner;

--
-- Name: courses_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.courses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.courses_id_seq OWNER TO neondb_owner;

--
-- Name: courses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.courses_id_seq OWNED BY public.courses.id;


--
-- Name: customers; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.customers (
    id integer NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    company text,
    type text DEFAULT 'retail'::text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    country text,
    city text,
    total_orders integer DEFAULT 0 NOT NULL,
    total_spent numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    notes text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.customers OWNER TO neondb_owner;

--
-- Name: customers_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.customers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.customers_id_seq OWNER TO neondb_owner;

--
-- Name: customers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.customers_id_seq OWNED BY public.customers.id;


--
-- Name: inventory; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.inventory (
    id integer NOT NULL,
    product_id integer NOT NULL,
    product_name text DEFAULT ''::text NOT NULL,
    quantity numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    unit text DEFAULT 'piece'::text NOT NULL,
    warehouse_id integer DEFAULT 1 NOT NULL,
    warehouse_name text DEFAULT 'Main Warehouse'::text NOT NULL,
    min_quantity numeric(12,2) DEFAULT '10'::numeric NOT NULL,
    max_quantity numeric(12,2),
    location text,
    batch_number text,
    expiry_date text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.inventory OWNER TO neondb_owner;

--
-- Name: inventory_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.inventory_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inventory_id_seq OWNER TO neondb_owner;

--
-- Name: inventory_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.inventory_id_seq OWNED BY public.inventory.id;


--
-- Name: invoices; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.invoices (
    id integer NOT NULL,
    invoice_number text NOT NULL,
    customer_id integer NOT NULL,
    customer_name text DEFAULT ''::text NOT NULL,
    type text DEFAULT 'invoice'::text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    subtotal numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    tax_rate numeric(5,2) DEFAULT '16'::numeric NOT NULL,
    tax_amount numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    total numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    due_date text NOT NULL,
    paid_date text,
    items jsonb DEFAULT '[]'::jsonb,
    notes text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.invoices OWNER TO neondb_owner;

--
-- Name: invoices_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.invoices_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.invoices_id_seq OWNER TO neondb_owner;

--
-- Name: invoices_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.invoices_id_seq OWNED BY public.invoices.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    title text NOT NULL,
    stage text DEFAULT 'new'::text NOT NULL,
    value numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    contact_name text NOT NULL,
    contact_email text,
    contact_phone text,
    company text,
    source text,
    probability integer DEFAULT 10 NOT NULL,
    assigned_to integer,
    expected_close_date text,
    notes text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.leads OWNER TO neondb_owner;

--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_id_seq OWNER TO neondb_owner;

--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: meetings; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.meetings (
    id integer NOT NULL,
    title text NOT NULL,
    description text,
    start_time text NOT NULL,
    end_time text NOT NULL,
    type text DEFAULT 'in-person'::text NOT NULL,
    status text DEFAULT 'scheduled'::text NOT NULL,
    location text,
    meeting_link text,
    organizer text NOT NULL,
    attendees jsonb DEFAULT '[]'::jsonb,
    related_to text,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.meetings OWNER TO neondb_owner;

--
-- Name: meetings_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.meetings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.meetings_id_seq OWNER TO neondb_owner;

--
-- Name: meetings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.meetings_id_seq OWNED BY public.meetings.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    order_number text NOT NULL,
    customer_id integer NOT NULL,
    customer_name text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    subtotal numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    tax numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    total numeric(12,2) DEFAULT '0'::numeric NOT NULL,
    currency text DEFAULT 'USD'::text NOT NULL,
    items jsonb DEFAULT '[]'::jsonb,
    notes text,
    shipping_address text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.orders OWNER TO neondb_owner;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO neondb_owner;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    grade text NOT NULL,
    color text NOT NULL,
    shape text,
    size text,
    gender text,
    age_group text,
    price numeric(12,2) NOT NULL,
    unit text DEFAULT 'piece'::text NOT NULL,
    stock_quantity integer DEFAULT 0 NOT NULL,
    image_url text,
    description text,
    tenant_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.products OWNER TO neondb_owner;

--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.products_id_seq OWNER TO neondb_owner;

--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.suppliers (
    id integer NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    country text NOT NULL,
    city text,
    address text,
    email text,
    phone text,
    website text,
    specialties jsonb DEFAULT '[]'::jsonb,
    rating numeric(3,1),
    status text DEFAULT 'active'::text NOT NULL,
    lat numeric(10,7),
    lng numeric(10,7),
    description text,
    image_url text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.suppliers OWNER TO neondb_owner;

--
-- Name: suppliers_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.suppliers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.suppliers_id_seq OWNER TO neondb_owner;

--
-- Name: suppliers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.suppliers_id_seq OWNED BY public.suppliers.id;


--
-- Name: supply_chain_nodes; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.supply_chain_nodes (
    id integer NOT NULL,
    name text NOT NULL,
    type text NOT NULL,
    country text NOT NULL,
    city text,
    contact_name text,
    contact_email text,
    contact_phone text,
    status text DEFAULT 'active'::text NOT NULL,
    capacity integer,
    certifications jsonb DEFAULT '[]'::jsonb,
    description text,
    lat numeric(10,7),
    lng numeric(10,7),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.supply_chain_nodes OWNER TO neondb_owner;

--
-- Name: supply_chain_nodes_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.supply_chain_nodes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.supply_chain_nodes_id_seq OWNER TO neondb_owner;

--
-- Name: supply_chain_nodes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.supply_chain_nodes_id_seq OWNED BY public.supply_chain_nodes.id;


--
-- Name: tenants; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.tenants (
    id integer NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    plan text DEFAULT 'starter'::text NOT NULL,
    status text DEFAULT 'active'::text NOT NULL,
    industry text,
    country text,
    logo text,
    website text,
    user_count integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.tenants OWNER TO neondb_owner;

--
-- Name: tenants_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.tenants_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.tenants_id_seq OWNER TO neondb_owner;

--
-- Name: tenants_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.tenants_id_seq OWNED BY public.tenants.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    password text NOT NULL,
    role text DEFAULT 'user'::text NOT NULL,
    tenant_id integer,
    avatar text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: accounts id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.accounts ALTER COLUMN id SET DEFAULT nextval('public.accounts_id_seq'::regclass);


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: automations id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.automations ALTER COLUMN id SET DEFAULT nextval('public.automations_id_seq'::regclass);


--
-- Name: courses id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.courses ALTER COLUMN id SET DEFAULT nextval('public.courses_id_seq'::regclass);


--
-- Name: customers id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.customers ALTER COLUMN id SET DEFAULT nextval('public.customers_id_seq'::regclass);


--
-- Name: inventory id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inventory ALTER COLUMN id SET DEFAULT nextval('public.inventory_id_seq'::regclass);


--
-- Name: invoices id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.invoices ALTER COLUMN id SET DEFAULT nextval('public.invoices_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Name: meetings id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.meetings ALTER COLUMN id SET DEFAULT nextval('public.meetings_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: suppliers id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.suppliers ALTER COLUMN id SET DEFAULT nextval('public.suppliers_id_seq'::regclass);


--
-- Name: supply_chain_nodes id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.supply_chain_nodes ALTER COLUMN id SET DEFAULT nextval('public.supply_chain_nodes_id_seq'::regclass);


--
-- Name: tenants id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.tenants ALTER COLUMN id SET DEFAULT nextval('public.tenants_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.accounts (id, name, code, type, balance, currency, description, is_active, created_at) FROM stdin;
1	Cash & Cash Equivalents	1001	asset	125000.00	USD	Primary cash account	t	2026-05-16 18:11:18.929721
2	Accounts Receivable	1100	asset	87500.00	USD	Outstanding customer invoices	t	2026-05-16 18:11:18.929721
3	Inventory - Raw Materials	1200	asset	245000.00	USD	Raw hides and materials in stock	t	2026-05-16 18:11:18.929721
4	Inventory - Finished Goods	1210	asset	189000.00	USD	Finished leather products	t	2026-05-16 18:11:18.929721
5	Accounts Payable	2001	liability	45000.00	USD	Outstanding supplier payments	t	2026-05-16 18:11:18.929721
6	VAT/Tax Payable	2100	liability	18500.00	USD	Tax obligations	t	2026-05-16 18:11:18.929721
7	Revenue - Product Sales	4001	revenue	456000.00	USD	Leather product sales revenue	t	2026-05-16 18:11:18.929721
8	Revenue - Services	4100	revenue	28000.00	USD	Processing and service fees	t	2026-05-16 18:11:18.929721
9	COGS - Raw Materials	5001	expense	185000.00	USD	Cost of raw materials used	t	2026-05-16 18:11:18.929721
10	Operating Expenses	5100	expense	62000.00	USD	General operating expenses	t	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: activities; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.activities (id, type, description, entity_type, entity_id, "user", created_at) FROM stdin;
1	order_created	New order ORD-1003 placed by Chen Wei for $14,500	order	3	System	2026-05-16 18:11:18.929721
2	lead_updated	Lead "Car Seat Manufacturer Deal" moved to Negotiation stage	lead	4	Sarah Kimani	2026-05-16 18:11:18.929721
3	invoice_paid	Invoice INV-1001 paid by Robert Kamau - $11,437.60	invoice	1	System	2026-05-16 18:11:18.929721
4	customer_added	New customer Maria Santos (Calzados Brasil) added	customer	6	James Ochieng	2026-05-16 18:11:18.929721
5	supplier_onboarded	New supplier Ethiopian Tanning Institute onboarded	supplier	6	Alex Mwangi	2026-05-16 18:11:18.929721
6	course_enrolled	Grace Njoroge enrolled in Leather Business Financial Management	course	4	System	2026-05-16 18:11:18.929721
7	meeting_scheduled	Q2 Sales Review meeting scheduled for May 20	meeting	1	Sarah Kimani	2026-05-16 18:11:18.929721
8	automation_triggered	Low Stock Alert triggered for Executive Briefcase	automation	1	System	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: automations; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.automations (id, name, description, trigger, action, conditions, is_active, run_count, last_run_at, created_at) FROM stdin;
1	Low Stock Alert	Send notification when inventory falls below minimum threshold	inventory_low_stock	send_email_notification	{"recipients": ["admin@leatherhub.com"], "threshold_percent": 20}	t	45	\N	2026-05-16 18:11:18.929721
2	New Lead Welcome Email	Automatically send welcome email when new lead is created	lead_created	send_email	{"stage": "new", "template": "lead_welcome"}	t	128	\N	2026-05-16 18:11:18.929721
3	Invoice Overdue Reminder	Send payment reminder for overdue invoices	invoice_overdue	send_payment_reminder	{"days_overdue": 7, "max_reminders": 3}	t	34	\N	2026-05-16 18:11:18.929721
4	Order Status Update SMS	SMS customer when order status changes to shipped	order_status_shipped	send_sms	{"message_template": "order_shipped"}	t	67	\N	2026-05-16 18:11:18.929721
5	Monthly Revenue Report	Generate and email monthly revenue summary	schedule_monthly	generate_report	{"day": 1, "recipients": ["admin@leatherhub.com", "sarah@leatherhub.com"]}	t	5	\N	2026-05-16 18:11:18.929721
6	Lead Stage Auto-Progress	Auto-advance leads idle in Qualified stage for 14+ days	lead_idle_14days	update_lead_stage	{"to_stage": "proposal", "from_stage": "qualified"}	f	12	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: courses; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.courses (id, title, description, category, level, status, duration, instructor, enrolled_count, completed_count, thumbnail_url, tags, tenant_id, created_at) FROM stdin;
1	Leather Grading & Quality Assessment	Learn to assess and grade leather by quality, finish and origin	Leather Craft	beginner	published	180	Prof. James Kariuki	145	89	\N	["grading", "quality", "assessment"]	\N	2026-05-16 18:11:18.929721
2	Hide Care & Preservation Techniques	Essential guide to preserving raw hides from farm to tannery	Hide Care	beginner	published	120	Dr. Amina Osei	98	62	\N	["preservation", "hides", "salting"]	\N	2026-05-16 18:11:18.929721
3	Chrome vs Vegetable Tanning Methods	Deep dive into different tanning processes and their applications	Leather Craft	intermediate	published	240	Prof. James Kariuki	76	41	\N	["tanning", "chrome", "vegetable"]	\N	2026-05-16 18:11:18.929721
4	Leather Business Financial Management	Accounting principles and financial planning for leather businesses	Accounting	intermediate	published	300	Grace Njoroge CPA	54	28	\N	["accounting", "finance", "business"]	\N	2026-05-16 18:11:18.929721
5	CRM for Leather Industry Sales Teams	Customer relationship management strategies for B2B leather sales	CRM & Sales	intermediate	published	200	Samuel Waweru MBA	67	35	\N	["crm", "sales", "customers"]	\N	2026-05-16 18:11:18.929721
6	Tax Compliance for Leather Exporters	VAT, customs duties and tax compliance for international trade	Compliance & Tax	advanced	published	280	Jennifer Mutua LLB	38	15	\N	["tax", "compliance", "export"]	\N	2026-05-16 18:11:18.929721
7	Customer Experience in Leather Retail	Building lasting client relationships in the leather goods industry	Customer Experience	beginner	published	150	Sarah Kimani	112	78	\N	["customer-service", "retail", "experience"]	\N	2026-05-16 18:11:18.929721
8	Sustainable Leather Sourcing	Ethical and sustainable sourcing practices in the leather supply chain	Leather Craft	advanced	draft	220	Dr. Peter Odhiambo	0	0	\N	["sustainability", "ethics", "sourcing"]	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.customers (id, name, email, phone, company, type, status, country, city, total_orders, total_spent, notes, tenant_id, created_at) FROM stdin;
1	Robert Kamau	robert.k@fashionke.com	+254 722 001 001	Fashion Kenya Ltd	wholesale	active	Kenya	Nairobi	14	28500.00	\N	\N	2026-05-16 18:11:18.929721
2	Amina Hassan	amina.h@boutique.et	+251 911 002 002	Boutique Addis	retail	active	Ethiopia	Addis Ababa	8	12400.00	\N	\N	2026-05-16 18:11:18.929721
3	Khalid Al-Rashid	khalid@gulftrade.ae	+971 50 003 003	Gulf Leather Trade	wholesale	active	UAE	Dubai	22	87600.00	\N	\N	2026-05-16 18:11:18.929721
4	Grace Nyambura	grace.n@shoemaster.ke	+254 733 004 004	Shoemaster Co.	manufacturer	active	Kenya	Mombasa	6	9800.00	\N	\N	2026-05-16 18:11:18.929721
5	Chen Wei	chen.w@sinotrade.cn	+86 138 005 0050	Sino Leather Trade	wholesale	active	China	Guangzhou	31	145000.00	\N	\N	2026-05-16 18:11:18.929721
6	Maria Santos	maria.s@calzados.br	+55 11 006 006	Calzados Brasil	manufacturer	active	Brazil	Sao Paulo	11	34200.00	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.inventory (id, product_id, product_name, quantity, unit, warehouse_id, warehouse_name, min_quantity, max_quantity, location, batch_number, expiry_date, tenant_id, created_at) FROM stdin;
1	1	Oxford Dress Shoe	48.00	piece	1	Main Warehouse Nairobi	20.00	200.00	Shelf A-01	\N	\N	\N	2026-05-16 18:11:18.929721
2	2	Loafer Casual	32.00	piece	1	Main Warehouse Nairobi	20.00	150.00	Shelf A-02	\N	\N	\N	2026-05-16 18:11:18.929721
3	3	Stiletto Heel	24.00	piece	1	Main Warehouse Nairobi	15.00	100.00	Shelf A-03	\N	\N	\N	2026-05-16 18:11:18.929721
4	6	Executive Briefcase	8.00	piece	1	Main Warehouse Nairobi	10.00	50.00	Shelf B-01	\N	\N	\N	2026-05-16 18:11:18.929721
5	7	Tote Handbag	22.00	piece	1	Main Warehouse Nairobi	10.00	80.00	Shelf B-02	\N	\N	\N	2026-05-16 18:11:18.929721
6	10	Tanned Cowhide	30.00	hide	2	Warehouse Nakuru	15.00	100.00	Section C-01	\N	\N	\N	2026-05-16 18:11:18.929721
7	11	Finished Calf Leather	45.00	side	2	Warehouse Nakuru	20.00	150.00	Section C-02	\N	\N	\N	2026-05-16 18:11:18.929721
8	12	Raw Goat Hide	120.00	hide	2	Warehouse Nakuru	50.00	300.00	Section D-01	\N	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.invoices (id, invoice_number, customer_id, customer_name, type, status, subtotal, tax_rate, tax_amount, total, currency, due_date, paid_date, items, notes, tenant_id, created_at) FROM stdin;
1	INV-1001	1	Robert Kamau	invoice	paid	9860.00	16.00	1577.60	11437.60	USD	2025-04-30	\N	[{"total": 3700, "quantity": 20, "unitPrice": 185, "description": "Oxford Dress Shoe x20"}, {"total": 4800, "quantity": 15, "unitPrice": 320, "description": "Executive Briefcase x15"}, {"total": 360, "quantity": 1, "unitPrice": 360, "description": "Shipping"}]	\N	\N	2026-05-16 18:11:18.929721
2	INV-1002	3	Khalid Al-Rashid	invoice	pending	25056.00	16.00	4008.96	29064.96	USD	2025-06-15	\N	[{"total": 12600, "quantity": 30, "unitPrice": 420, "description": "Tanned Cowhide x30"}, {"total": 8960, "quantity": 32, "unitPrice": 280, "description": "Finished Calf Leather x32"}, {"total": 3496, "quantity": 1, "unitPrice": 3496, "description": "Processing Fee"}]	\N	\N	2026-05-16 18:11:18.929721
3	INV-1003	5	Chen Wei	invoice	overdue	14500.00	16.00	2320.00	16820.00	USD	2025-05-01	\N	[{"total": 12375, "quantity": 45, "unitPrice": 275, "description": "Tote Handbag x45"}, {"total": 2125, "quantity": 1, "unitPrice": 2125, "description": "Packaging & Shipping"}]	\N	\N	2026-05-16 18:11:18.929721
4	INV-1004	2	Amina Hassan	receipt	paid	3712.00	16.00	593.92	4305.92	USD	2025-05-10	\N	[{"total": 3250, "quantity": 50, "unitPrice": 65, "description": "Belt Classic x50"}, {"total": 462, "quantity": 1, "unitPrice": 462, "description": "Packaging"}]	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.leads (id, title, stage, value, contact_name, contact_email, contact_phone, company, source, probability, assigned_to, expected_close_date, notes, tenant_id, created_at) FROM stdin;
1	Shoe Factory Supply Contract	qualified	45000.00	Ahmed Yusuf	ahmed@shoemaster.et	+251 922 111 222	Ethiopian Shoe Co.	Trade Show	65	\N	2025-07-15	\N	\N	2026-05-16 18:11:18.929721
2	Tannery Raw Hide Supply	proposal	28000.00	James Kariuki	james.k@tannery.ke	+254 722 333 444	Rift Valley Tannery	Referral	75	\N	2025-06-30	\N	\N	2026-05-16 18:11:18.929721
3	Leather Bag Wholesale	new	15000.00	Fatima Al-Zabi	fatima@luxbags.ae	+971 55 444 555	Lux Bags Dubai	Website	25	\N	2025-08-01	\N	\N	2026-05-16 18:11:18.929721
4	Car Seat Manufacturer Deal	negotiation	120000.00	Park Joo-hyun	park@autoparts.kr	+82 10 555 666	KoreaAuto Parts	LinkedIn	85	\N	2025-06-15	\N	\N	2026-05-16 18:11:18.929721
5	Belt Production Partnership	won	32000.00	Pedro Alvarez	pedro@beltco.mx	+52 55 666 777	BeltCo Mexico	Email	100	\N	2025-05-01	\N	\N	2026-05-16 18:11:18.929721
6	Sandal Export Order	lost	8000.00	Kofi Mensah	kofi@sandals.gh	+233 24 777 888	Ghana Sandals Ltd	Cold Call	0	\N	2025-04-01	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: meetings; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.meetings (id, title, description, start_time, end_time, type, status, location, meeting_link, organizer, attendees, related_to, notes, created_at) FROM stdin;
1	Q2 Sales Review	Quarterly sales performance review and Q3 planning	2025-05-20 09:00:00	2025-05-20 11:00:00	virtual	scheduled	\N	https://meet.leatherhub.com/q2-review	Sarah Kimani	["Alex Mwangi", "James Ochieng", "Robert Kamau"]	Sales Platform	\N	2026-05-16 18:11:18.929721
2	Supplier Onboarding - Rift Valley Tannery	Initial meeting to onboard new tannery supplier	2025-05-22 14:00:00	2025-05-22 15:30:00	in-person	scheduled	Nakuru Office, Kenya	\N	Alex Mwangi	["James Kariuki", "Peter Ochieng"]	Supplier Management	\N	2026-05-16 18:11:18.929721
3	Leather Tech Conference 2025	Annual leather industry technology conference	2025-06-10 08:00:00	2025-06-12 18:00:00	in-person	scheduled	Kenyatta International Convention Centre, Nairobi	\N	Alex Mwangi	["Sarah Kimani", "James Ochieng", "Grace Njoroge"]	Industry Event	\N	2026-05-16 18:11:18.929721
4	Hide Quality Training Session	Training for procurement team on hide quality standards	2025-05-19 10:00:00	2025-05-19 12:00:00	virtual	completed	\N	https://meet.leatherhub.com/hide-training	James Ochieng	["Procurement Team", "Quality Team"]	Learning Platform	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.orders (id, order_number, customer_id, customer_name, status, subtotal, tax, total, currency, items, notes, shipping_address, tenant_id, created_at) FROM stdin;
1	ORD-1001	1	Robert Kamau	delivered	8500.00	1360.00	9860.00	USD	[{"total": 3700, "quantity": 20, "productId": 1, "unitPrice": 185, "productName": "Oxford Dress Shoe"}, {"total": 4800, "quantity": 15, "productId": 6, "unitPrice": 320, "productName": "Executive Briefcase"}]	\N	\N	\N	2026-05-16 18:11:18.929721
2	ORD-1002	3	Khalid Al-Rashid	processing	21600.00	3456.00	25056.00	USD	[{"total": 12600, "quantity": 30, "productId": 10, "unitPrice": 420, "productName": "Tanned Cowhide"}, {"total": 8960, "quantity": 32, "productId": 11, "unitPrice": 280, "productName": "Finished Calf Leather"}]	\N	\N	\N	2026-05-16 18:11:18.929721
3	ORD-1003	5	Chen Wei	pending	12500.00	2000.00	14500.00	USD	[{"total": 12375, "quantity": 45, "productId": 7, "unitPrice": 275, "productName": "Tote Handbag"}]	\N	\N	\N	2026-05-16 18:11:18.929721
4	ORD-1004	2	Amina Hassan	shipped	3200.00	512.00	3712.00	USD	[{"total": 3250, "quantity": 50, "productId": 8, "unitPrice": 65, "productName": "Belt Classic"}]	\N	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.products (id, name, category, grade, color, shape, size, gender, age_group, price, unit, stock_quantity, image_url, description, tenant_id, created_at) FROM stdin;
1	Oxford Dress Shoe	Shoes	Grade A	Black	Oxford	42	Men	Adult	185.00	piece	48	\N	Full-grain leather Oxford, hand-stitched welt	1	2026-05-16 18:11:18.929721
2	Loafer Casual	Shoes	Grade A	Tan	Loafer	40	Men	Adult	145.00	piece	32	\N	Genuine leather penny loafer	1	2026-05-16 18:11:18.929721
3	Stiletto Heel	Shoes	Grade A	Burgundy	Stiletto	37	Women	Adult	165.00	piece	24	\N	Patent leather stiletto	1	2026-05-16 18:11:18.929721
4	Ankle Boot	Shoes	Grade B	Brown	Boot	38	Women	Adult	125.00	piece	36	\N	Soft leather ankle boot with zip	1	2026-05-16 18:11:18.929721
5	Kids Sandal	Sandals	Grade B	Natural	Sandal	28	Unisex	Kids	45.00	piece	60	\N	Durable leather sandal for children	1	2026-05-16 18:11:18.929721
6	Executive Briefcase	Bags	Grade A	Dark Brown	Briefcase	L	Men	Adult	320.00	piece	18	\N	Full-grain leather executive briefcase	1	2026-05-16 18:11:18.929721
7	Tote Handbag	Bags	Grade A	Cognac	Tote	M	Women	Adult	275.00	piece	22	\N	Vegetable-tanned leather tote	1	2026-05-16 18:11:18.929721
8	Belt Classic	Belts	Grade A	Black	Straight	34	Men	Adult	65.00	piece	85	\N	Genuine leather dress belt	1	2026-05-16 18:11:18.929721
9	Car Seat Cover Set	Car Seats	Grade B	Beige	Full Set	Universal	Unisex	Adult	580.00	set	12	\N	Premium leather car seat cover set	1	2026-05-16 18:11:18.929721
10	Tanned Cowhide	Tanned Leather	Grade A	Natural	Full Hide	50sqft	Unisex	Adult	420.00	hide	30	\N	Chrome-tanned full cowhide	1	2026-05-16 18:11:18.929721
11	Finished Calf Leather	Finished Leather	Grade A	Black	Side	25sqft	Unisex	Adult	280.00	side	45	\N	Drum-dyed finished calf leather	1	2026-05-16 18:11:18.929721
12	Raw Goat Hide	Raw Hides	Grade B	Natural	Full Hide	15sqft	Unisex	Adult	35.00	hide	120	\N	Fresh salted goat hide	1	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.suppliers (id, name, type, country, city, address, email, phone, website, specialties, rating, status, lat, lng, description, image_url, created_at) FROM stdin;
1	Maasai Hide Farmers Coop	Farmer	Kenya	Narok	\N	coop@maasaihides.ke	+254 722 111 001	\N	["Cattle Hides", "Goat Skins", "Sheep Skins"]	4.5	active	-1.3000000	35.8000000	Leading pastoral farming cooperative supplying premium hides	\N	2026-05-16 18:11:18.929721
2	Addis Ababa Abattoir	Abattoir	Ethiopia	Addis Ababa	\N	supply@abaattoir.et	+251 911 222 002	\N	["Cowhide", "Sheepskin", "Goat Hide"]	4.2	active	9.0000000	38.7000000	Government-certified abattoir with daily hide collection	\N	2026-05-16 18:11:18.929721
3	Rift Valley Tannery	Tannery	Kenya	Nakuru	\N	sales@rvtannery.ke	+254 733 333 003	\N	["Chrome Tanning", "Vegetable Tanning", "Wet Blue"]	4.8	active	-0.3000000	36.1000000	ISO-certified tannery specializing in full-grain leather	\N	2026-05-16 18:11:18.929721
4	Nairobi Leather Finishers	Finisher	Kenya	Nairobi	\N	info@nairobileather.ke	+254 722 444 004	\N	["Finishing", "Dyeing", "Embossing", "Polishing"]	4.6	active	-1.2800000	36.8200000	Premium leather finishing and surface treatment specialists	\N	2026-05-16 18:11:18.929721
5	East Africa Leather Wholesale	Wholesaler	Kenya	Nairobi	\N	wholesale@ealw.ke	+254 733 555 005	\N	["Finished Leather", "Semi-finished", "Lining Leather"]	4.3	active	-1.2900000	36.8300000	Largest leather wholesale distributor in East Africa	\N	2026-05-16 18:11:18.929721
6	Ethiopian Tanning Institute	Tannery	Ethiopia	Dire Dawa	\N	contact@eti.et	+251 920 666 006	\N	["Goat Leather", "Sheep Leather", "Nappa"]	4.7	active	9.5900000	41.8600000	Government-supported tannery with export certification	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: supply_chain_nodes; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.supply_chain_nodes (id, name, type, country, city, contact_name, contact_email, contact_phone, status, capacity, certifications, description, lat, lng, created_at) FROM stdin;
1	Kajiado Cattle Farmers Union	Farmer	Kenya	Kajiado	John Munene	john@kajiado.ke	\N	active	5000	["ISO 9001", "KEBS Certified"]	Large cattle farming union with 500+ member farmers	\N	\N	2026-05-16 18:11:18.929721
2	Kisumu Municipal Abattoir	Abattoir	Kenya	Kisumu	Peter Odhiambo	peter@kisumu.abattoir.ke	\N	active	200	["Halal Certified", "ISO 22000"]	Municipal abattoir processing 200 animals daily	\N	\N	2026-05-16 18:11:18.929721
3	Lake Victoria Tannery	Tannery	Kenya	Kisumu	Alice Akinyi	alice@lvt.ke	\N	active	1000	["REACH Compliant", "Leather WG Member"]	Modern tannery with effluent treatment plant	\N	\N	2026-05-16 18:11:18.929721
4	Nairobi Leather Finishing Hub	Finisher	Kenya	Nairobi	David Kamau	david@nlf.ke	\N	active	500	["ISO 9001"]	Centralized leather finishing facility	\N	\N	2026-05-16 18:11:18.929721
5	EA Leather Wholesale Market	Wholesaler	Kenya	Nairobi	Susan Wanjiru	susan@ealwm.ke	\N	active	10000	[]	Largest wholesale leather market in East Africa	\N	\N	2026-05-16 18:11:18.929721
6	Bata Shoe Factory Nairobi	Manufacturer	Kenya	Nairobi	Michael Njeru	michael@bata.ke	\N	active	3000	["ISO 9001", "SA8000"]	Major footwear manufacturer	\N	\N	2026-05-16 18:11:18.929721
7	Marikiti Leather Market	Retailer	Kenya	Nairobi	Hannah Mwangi	hannah@marikiti.ke	\N	active	\N	[]	Historic leather retail market in downtown Nairobi	\N	\N	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.tenants (id, name, slug, plan, status, industry, country, logo, website, user_count, created_at) FROM stdin;
1	Savannah Leather Co.	savannah-leather	enterprise	active	Leather Manufacturing	Kenya	\N	\N	12	2026-05-16 18:11:18.929721
2	TanCraft Industries	tancraft	professional	active	Tanning & Processing	Ethiopia	\N	\N	8	2026-05-16 18:11:18.929721
3	Nairobi Hide Traders	nairobi-hide	starter	active	Hide Trading	Kenya	\N	\N	3	2026-05-16 18:11:18.929721
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, email, name, password, role, tenant_id, avatar, created_at) FROM stdin;
1	admin@leatherhub.com	Alex Mwangi	demo123	admin	1	\N	2026-05-16 18:11:18.929721
2	sarah@leatherhub.com	Sarah Kimani	demo123	manager	1	\N	2026-05-16 18:11:18.929721
3	james@leatherhub.com	James Ochieng	demo123	user	1	\N	2026-05-16 18:11:18.929721
\.


--
-- Name: accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.accounts_id_seq', 10, true);


--
-- Name: activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.activities_id_seq', 8, true);


--
-- Name: automations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.automations_id_seq', 6, true);


--
-- Name: courses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.courses_id_seq', 8, true);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.customers_id_seq', 6, true);


--
-- Name: inventory_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.inventory_id_seq', 8, true);


--
-- Name: invoices_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.invoices_id_seq', 4, true);


--
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.leads_id_seq', 6, true);


--
-- Name: meetings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.meetings_id_seq', 4, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.orders_id_seq', 4, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.products_id_seq', 12, true);


--
-- Name: suppliers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.suppliers_id_seq', 6, true);


--
-- Name: supply_chain_nodes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.supply_chain_nodes_id_seq', 7, true);


--
-- Name: tenants_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.tenants_id_seq', 3, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.users_id_seq', 3, true);


--
-- Name: accounts accounts_code_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_code_unique UNIQUE (code);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.activities
    ADD CONSTRAINT activities_pkey PRIMARY KEY (id);


--
-- Name: automations automations_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.automations
    ADD CONSTRAINT automations_pkey PRIMARY KEY (id);


--
-- Name: courses courses_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.courses
    ADD CONSTRAINT courses_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (id);


--
-- Name: invoices invoices_invoice_number_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_invoice_number_unique UNIQUE (invoice_number);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: meetings meetings_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.meetings
    ADD CONSTRAINT meetings_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_unique UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: supply_chain_nodes supply_chain_nodes_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.supply_chain_nodes
    ADD CONSTRAINT supply_chain_nodes_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_slug_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_slug_unique UNIQUE (slug);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

\unrestrict YpNcDmhmuJS7cVbimWwPB31hIFgCdkt9VecPYt2mBVJAgpEGcBPyfeT2P5hcZFs

