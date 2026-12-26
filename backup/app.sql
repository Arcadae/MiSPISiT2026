--
-- PostgreSQL database dump
--

\restrict dlYvFsrSYNAQePgbwa3rNIEw2RTPa4btKGYx4czVTDh02lUXtRzpE4WecLJRHSK

-- Dumped from database version 16.16 (Debian 16.16-1.pgdg13+1)
-- Dumped by pg_dump version 16.16 (Debian 16.16-1.pgdg13+1)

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

ALTER TABLE IF EXISTS ONLY public.pgmigrations DROP CONSTRAINT IF EXISTS pgmigrations_pkey;
ALTER TABLE IF EXISTS ONLY public.inserts DROP CONSTRAINT IF EXISTS inserts_pkey;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_pkey;
ALTER TABLE IF EXISTS public.pgmigrations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.inserts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.events ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.pgmigrations_id_seq;
DROP TABLE IF EXISTS public.pgmigrations;
DROP SEQUENCE IF EXISTS public.inserts_id_seq;
DROP TABLE IF EXISTS public.inserts;
DROP SEQUENCE IF EXISTS public.events_id_seq;
DROP TABLE IF EXISTS public.events;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: events; Type: TABLE; Schema: public; Owner: app
--

CREATE TABLE public.events (
    id integer NOT NULL,
    action_type text NOT NULL,
    record_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.events OWNER TO app;

--
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: app
--

CREATE SEQUENCE public.events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.events_id_seq OWNER TO app;

--
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- Name: inserts; Type: TABLE; Schema: public; Owner: app
--

CREATE TABLE public.inserts (
    id integer NOT NULL,
    start_time numeric NOT NULL,
    duration numeric NOT NULL,
    ad_file text NOT NULL,
    transition text NOT NULL,
    status text NOT NULL,
    comment text DEFAULT ''::text
);


ALTER TABLE public.inserts OWNER TO app;

--
-- Name: inserts_id_seq; Type: SEQUENCE; Schema: public; Owner: app
--

CREATE SEQUENCE public.inserts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inserts_id_seq OWNER TO app;

--
-- Name: inserts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app
--

ALTER SEQUENCE public.inserts_id_seq OWNED BY public.inserts.id;


--
-- Name: pgmigrations; Type: TABLE; Schema: public; Owner: app
--

CREATE TABLE public.pgmigrations (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    run_on timestamp without time zone NOT NULL
);


ALTER TABLE public.pgmigrations OWNER TO app;

--
-- Name: pgmigrations_id_seq; Type: SEQUENCE; Schema: public; Owner: app
--

CREATE SEQUENCE public.pgmigrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pgmigrations_id_seq OWNER TO app;

--
-- Name: pgmigrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: app
--

ALTER SEQUENCE public.pgmigrations_id_seq OWNED BY public.pgmigrations.id;


--
-- Name: events id; Type: DEFAULT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- Name: inserts id; Type: DEFAULT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.inserts ALTER COLUMN id SET DEFAULT nextval('public.inserts_id_seq'::regclass);


--
-- Name: pgmigrations id; Type: DEFAULT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.pgmigrations ALTER COLUMN id SET DEFAULT nextval('public.pgmigrations_id_seq'::regclass);


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: app
--

COPY public.events (id, action_type, record_id, created_at) FROM stdin;
1	CREATE_INSERT	6	2026-12-11 14:01:00.19881
2	CREATE_INSERT	7	2026-12-11 14:08:45.938799
3	CREATE_INSERT	8	2026-12-11 14:14:46.006693
4	CREATE_INSERT	9	2026-12-11 15:01:09.758771
5	CREATE_INSERT	10	2026-12-11 15:09:39.524255
\.


--
-- Data for Name: inserts; Type: TABLE DATA; Schema: public; Owner: app
--

COPY public.inserts (id, start_time, duration, ad_file, transition, status, comment) FROM stdin;
1	3600	90	ad_001	crossfade	ready	
2	5400	90	ad_001.mp4	crossfade	ready	
3	8400	120	ad_002.mp4	cut	ready	
4	10600	120	ad_003.mp4	crossfade	ready	
5	11560	30	ad_test1.mp4	crossfade	ready	
6	87900	30	ad_testLab5.mp4	crossfade	ready	
7	1111	30	ad_testLab5.mp4	crossfade	ready	
8	1333	33	ad_testLab5-3.mp4	cut	ready	
9	1010	35	ad_testLab6.mp4	crossfade	ready	Комментарий для лабораторной № 6
10	11110	35	ad_testLab6-2.mp4	crossfade	ready	Комментарий для лабораторной работы № 6 - 2.
\.


--
-- Data for Name: pgmigrations; Type: TABLE DATA; Schema: public; Owner: app
--

COPY public.pgmigrations (id, name, run_on) FROM stdin;
1	1_initial-schema	2026-12-11 15:00:22.759099
2	2_add-comment	2026-12-11 15:00:22.759099
\.


--
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: app
--

SELECT pg_catalog.setval('public.events_id_seq', 5, true);


--
-- Name: inserts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: app
--

SELECT pg_catalog.setval('public.inserts_id_seq', 10, true);


--
-- Name: pgmigrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: app
--

SELECT pg_catalog.setval('public.pgmigrations_id_seq', 2, true);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: inserts inserts_pkey; Type: CONSTRAINT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.inserts
    ADD CONSTRAINT inserts_pkey PRIMARY KEY (id);


--
-- Name: pgmigrations pgmigrations_pkey; Type: CONSTRAINT; Schema: public; Owner: app
--

ALTER TABLE ONLY public.pgmigrations
    ADD CONSTRAINT pgmigrations_pkey PRIMARY KEY (id);


--
-- PostgreSQL database dump complete
--

\unrestrict dlYvFsrSYNAQePgbwa3rNIEw2RTPa4btKGYx4czVTDh02lUXtRzpE4WecLJRHSK

