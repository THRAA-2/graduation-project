--
-- PostgreSQL database dump
--

-- Dumped from database version 17.6 (0d47993)
-- Dumped by pg_dump version 17.0

-- Started on 2025-11-29 02:49:35

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 6 (class 2615 OID 16484)
-- Name: drizzle; Type: SCHEMA; Schema: -; Owner: neondb_owner
--

CREATE SCHEMA drizzle;


ALTER SCHEMA drizzle OWNER TO neondb_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 218 (class 1259 OID 16485)
-- Name: __drizzle_migrations; Type: TABLE; Schema: drizzle; Owner: neondb_owner
--

CREATE TABLE drizzle.__drizzle_migrations (
    id integer NOT NULL,
    hash text NOT NULL,
    created_at bigint
);


ALTER TABLE drizzle.__drizzle_migrations OWNER TO neondb_owner;

--
-- TOC entry 219 (class 1259 OID 16490)
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE; Schema: drizzle; Owner: neondb_owner
--

CREATE SEQUENCE drizzle.__drizzle_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNER TO neondb_owner;

--
-- TOC entry 3545 (class 0 OID 0)
-- Dependencies: 219
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: drizzle; Owner: neondb_owner
--

ALTER SEQUENCE drizzle.__drizzle_migrations_id_seq OWNED BY drizzle.__drizzle_migrations.id;


--
-- TOC entry 220 (class 1259 OID 16491)
-- Name: book_similarity; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.book_similarity (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    book_id1 uuid NOT NULL,
    book_id2 uuid NOT NULL,
    similarity_score numeric(5,4) NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.book_similarity OWNER TO neondb_owner;

--
-- TOC entry 221 (class 1259 OID 16496)
-- Name: books; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.books (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    author text NOT NULL,
    isbn character varying(13),
    publication_date timestamp without time zone,
    category text NOT NULL,
    subcategory text,
    summary text,
    cover_image_url text,
    price numeric(10,2),
    is_electronic boolean DEFAULT false,
    is_available boolean DEFAULT true,
    rating numeric(3,2) DEFAULT 0.00,
    review_count integer DEFAULT 0,
    format character varying DEFAULT 'physical'::character varying,
    pdf_url text,
    audio_url text,
    audio_duration integer,
    file_size integer,
    sample_url text,
    narrator text,
    language character varying DEFAULT 'en'::character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    preview_pages jsonb,
    total_pages integer,
    preview_page_count integer DEFAULT 10,
    is_childrens_book boolean DEFAULT false,
    age_group character varying,
    author_id integer
);


ALTER TABLE public.books OWNER TO neondb_owner;

--
-- TOC entry 222 (class 1259 OID 16512)
-- Name: cart_items; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.cart_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    book_id uuid NOT NULL,
    quantity integer DEFAULT 1,
    purchase_type character varying DEFAULT 'buy'::character varying,
    borrow_duration character varying,
    is_gift_wrap boolean DEFAULT false,
    gift_message text,
    created_at timestamp without time zone DEFAULT now(),
    gift_wrap_type character varying
);


ALTER TABLE public.cart_items OWNER TO neondb_owner;

--
-- TOC entry 223 (class 1259 OID 16522)
-- Name: categories; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    description text,
    icon text,
    book_count integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.categories OWNER TO neondb_owner;

--
-- TOC entry 224 (class 1259 OID 16530)
-- Name: comments; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.comments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    content text NOT NULL,
    discussion_id uuid NOT NULL,
    user_id character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.comments OWNER TO neondb_owner;

--
-- TOC entry 225 (class 1259 OID 16537)
-- Name: discussions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.discussions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    book_id uuid,
    user_id character varying NOT NULL,
    comment_count integer DEFAULT 0,
    view_count integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.discussions OWNER TO neondb_owner;

--
-- TOC entry 226 (class 1259 OID 16547)
-- Name: downloads; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.downloads (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    book_id uuid NOT NULL,
    download_type character varying NOT NULL,
    download_url text NOT NULL,
    download_count integer DEFAULT 1,
    last_downloaded_at timestamp without time zone DEFAULT now(),
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.downloads OWNER TO neondb_owner;

--
-- TOC entry 227 (class 1259 OID 16556)
-- Name: follows; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.follows (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    follower_id integer NOT NULL,
    following_id integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.follows OWNER TO neondb_owner;

--
-- TOC entry 228 (class 1259 OID 16561)
-- Name: order_items; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid NOT NULL,
    book_id uuid NOT NULL,
    quantity integer NOT NULL,
    price numeric(10,2) NOT NULL,
    purchase_type character varying DEFAULT 'buy'::character varying,
    borrow_duration character varying,
    is_gift_wrap boolean DEFAULT false,
    gift_message text
);


ALTER TABLE public.order_items OWNER TO neondb_owner;

--
-- TOC entry 229 (class 1259 OID 16569)
-- Name: orders; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    total numeric(10,2) NOT NULL,
    status character varying DEFAULT 'pending'::character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.orders OWNER TO neondb_owner;

--
-- TOC entry 230 (class 1259 OID 16577)
-- Name: recommendations; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.recommendations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id integer NOT NULL,
    book_id uuid NOT NULL,
    recommendation_type character varying(50) NOT NULL,
    score numeric(5,2) NOT NULL,
    reason text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.recommendations OWNER TO neondb_owner;

--
-- TOC entry 231 (class 1259 OID 16584)
-- Name: reviews; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    book_id uuid NOT NULL,
    rating integer NOT NULL,
    content text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.reviews OWNER TO neondb_owner;

--
-- TOC entry 232 (class 1259 OID 16591)
-- Name: sessions; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.sessions (
    sid character varying NOT NULL,
    sess jsonb NOT NULL,
    expire timestamp without time zone NOT NULL
);


ALTER TABLE public.sessions OWNER TO neondb_owner;

--
-- TOC entry 233 (class 1259 OID 16596)
-- Name: user_preferences; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.user_preferences (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id integer NOT NULL,
    preferred_categories text[],
    preferred_authors text[],
    preferred_format character varying(20),
    rating_threshold numeric(3,2) DEFAULT 0.0,
    price_range_min numeric(10,2) DEFAULT 0.0,
    price_range_max numeric(10,2) DEFAULT 100.0,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    preferred_formats text[],
    reading_goals jsonb,
    notification_settings jsonb
);


ALTER TABLE public.user_preferences OWNER TO neondb_owner;

--
-- TOC entry 234 (class 1259 OID 16607)
-- Name: user_reading_behavior; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.user_reading_behavior (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id integer NOT NULL,
    book_id uuid NOT NULL,
    action_type character varying(50) NOT NULL,
    interaction_score numeric(5,2) DEFAULT 0.0,
    time_spent integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.user_reading_behavior OWNER TO neondb_owner;

--
-- TOC entry 235 (class 1259 OID 16614)
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying NOT NULL,
    password character varying NOT NULL,
    "firstName" character varying,
    "lastName" character varying,
    "profileImageUrl" character varying,
    "userType" character varying DEFAULT 'reader'::character varying,
    "createdAt" timestamp without time zone DEFAULT now(),
    "updatedAt" timestamp without time zone DEFAULT now(),
    username character varying,
    "isAuthor" boolean DEFAULT false,
    bio text,
    profile_image_url text,
    user_type character varying DEFAULT 'reader'::character varying
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- TOC entry 236 (class 1259 OID 16624)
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
-- TOC entry 3546 (class 0 OID 0)
-- Dependencies: 236
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- TOC entry 237 (class 1259 OID 16625)
-- Name: wishlist; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.wishlist (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id character varying NOT NULL,
    book_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.wishlist OWNER TO neondb_owner;

--
-- TOC entry 3257 (class 2604 OID 16632)
-- Name: __drizzle_migrations id; Type: DEFAULT; Schema: drizzle; Owner: neondb_owner
--

ALTER TABLE ONLY drizzle.__drizzle_migrations ALTER COLUMN id SET DEFAULT nextval('drizzle.__drizzle_migrations_id_seq'::regclass);


--
-- TOC entry 3312 (class 2604 OID 16633)
-- Name: users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- TOC entry 3520 (class 0 OID 16485)
-- Dependencies: 218
-- Data for Name: __drizzle_migrations; Type: TABLE DATA; Schema: drizzle; Owner: neondb_owner
--

COPY drizzle.__drizzle_migrations (id, hash, created_at) FROM stdin;
\.


--
-- TOC entry 3522 (class 0 OID 16491)
-- Dependencies: 220
-- Data for Name: book_similarity; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.book_similarity (id, book_id1, book_id2, similarity_score, created_at) FROM stdin;
\.


--
-- TOC entry 3523 (class 0 OID 16496)
-- Dependencies: 221
-- Data for Name: books; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.books (id, title, author, isbn, publication_date, category, subcategory, summary, cover_image_url, price, is_electronic, is_available, rating, review_count, format, pdf_url, audio_url, audio_duration, file_size, sample_url, narrator, language, created_at, updated_at, preview_pages, total_pages, preview_page_count, is_childrens_book, age_group, author_id) FROM stdin;
fc599273-6a9a-43fb-a92a-28a6693e4626	Sapiens	Yuval Noah Harari	\N	\N	History	\N	A Brief History of Humankind	https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	16.99	t	t	4.70	3421	physical	\N	\N	\N	\N	\N	\N	en	2025-07-09 06:35:38.305789	2025-07-09 06:35:38.305789	\N	\N	10	f	\N	3
ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	The Seven Moons of Maali Almeida	Shehan Karunatilaka	\N	\N	Fiction	\N	A darkly comic fantasy set during Sri Lankas civil war	https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	18.99	f	t	4.20	456	physical	\N	\N	\N	\N	\N	\N	en	2025-07-09 06:35:38.305789	2025-07-09 06:35:38.305789	\N	\N	10	f	\N	3
48d74a45-0f6b-48d1-b292-d5a6b6f23310	Educated	Tara Westover	\N	\N	Biography	\N	A powerful memoir about education and family	https://images.unsplash.com/photo-1553729459-efe14ef6055d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	14.99	t	t	4.60	2103	physical	\N	\N	\N	\N	\N	\N	en	2025-07-09 06:35:38.305789	2025-07-09 06:35:38.305789	\N	\N	10	f	\N	3
affcf715-7b32-418e-a73e-c4030b6411e8	The Rainbow Adventure	Emma Thompson	\N	\N	Children	\N	Join Benny the Bear on a magical journey through a colorful rainbow forest where every page brings new surprises and friends!	https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=600	9.99	t	t	4.80	156	ebook	\N	https://www.soundjay.com/misc/sounds/bell-ringing-05.wav	\N	\N	\N	\N	en	2025-07-21 04:28:24.121312	2025-07-21 04:28:24.121312	\N	\N	10	t	3-6	3
0b1dc343-948e-4f67-a973-dfe8240538b1	The Psychology of Money	Morgan Housel	\N	\N	Business	\N	Timeless lessons on wealth, greed, and happiness	https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	12.99	t	t	4.80	2847	physical	\N	\N	\N	\N	\N	\N	en	2025-07-09 06:35:38.305789	2025-07-09 06:35:38.305789	[{"type": "text", "content": "Introduction\\\\n\\\\nMoney is everywhere, it affects all of us, and confuses most of us. Everyone thinks about it a little differently. It offers lessons on things that apply to everyone, no matter what you want to do with your life.", "pageNumber": 1}, {"type": "text", "content": "The premise of this book is that doing well with money has a little to do with how smart you are and a lot to do with how you behave. And behavior is hard to teach, even to really smart people.", "pageNumber": 2}, {"type": "text", "content": "A genius who loses control of their emotions can be a financial disaster. The opposite is also true. Ordinary folks with no financial education can be wealthy if they have a handful of behavioral skills that have nothing to do with formal measures of intelligence.", "pageNumber": 3}, {"type": "text", "content": "Chapter 1: No One is Crazy\\\\n\\\\nYour personal experiences with money make up maybe 0.00000001% of what has happened in the world, but maybe 80% of how you think the world works.", "pageNumber": 4}, {"type": "text", "content": "We all make decisions based on our own unique experiences that seem to make sense to us in a given moment. But every decision makes sense to the person making it at the time they made it.", "pageNumber": 5}]	256	5	f	\N	3
0ecc3b4d-1138-4b40-9703-d275471e9429	Atomic Habits	James Clear	\N	\N	Business	\N	An Easy & Proven Way to Build Good Habits & Break Bad Ones	https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	15.99	t	t	4.90	1892	physical	\N	\N	\N	\N	\N	\N	en	2025-07-09 06:35:38.305789	2025-07-09 06:35:38.305789	[{"type": "text", "content": "Introduction\\\\n\\\\nMy Story\\\\n\\\\nOn a warm Tuesday evening in October, I was hit by a baseball bat. At least, that is what it felt like. As I rounded second base during a high school baseball game, a ground ball was hit to the shortstop.", "pageNumber": 1}, {"type": "text", "content": "I was sprinting toward third base when I collided with the bat. The impact was so severe that I was knocked unconscious before I hit the ground. When I awoke, I was in the hospital with a broken nose and multiple head injuries.", "pageNumber": 2}, {"type": "text", "content": "Chapter 1: The Surprising Power of Atomic Habits\\\\n\\\\nIT IS SO EASY to overestimate the importance of one defining moment and underestimate the value of making small improvements on a daily basis.", "pageNumber": 3}, {"type": "text", "content": "Too often, we convince ourselves that massive success requires massive action. Whether it is losing weight, building a business, writing a book, or achieving any other goal, we put pressure on ourselves to make some earth-shattering improvement.", "pageNumber": 4}, {"type": "text", "content": "Meanwhile, improving by 1 percent is not particularly notable—sometimes it is not even noticeable—but it can be far more meaningful, especially in the long run. The difference a tiny improvement can make over time is astounding.", "pageNumber": 5}]	320	5	f	\N	3
de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	Alice In the Wonderland	Jamal Writer		2025-07-17 00:00:00	technology	Subset	Alice In the Wonderland; As so it goes	https://sapienlabs.org/wp-content/uploads/2019/08/AIWS-1024x715.png	50.00	t	t	0.00	0	ebook	https://sapienlabs.org/wp-content/uploads/2019/08/AIWS-1024x715.png	\N	\N	\N	https://sapienlabs.org/wp-content/uploads/2019/08/AIWS-1024x715.png	\N	en	2025-07-21 05:56:40.540025	2025-07-21 05:56:40.540025	\N	40	2	t	6-8	3
e9157ed4-0953-4831-b6ae-19736f0dbace	Snow White	Jamal Writer		2025-07-17 00:00:00	romance		Snow White	https://lumiere-a.akamaihd.net/v1/images/p_snowwhiteandthesevendwarfs_19871_806c8934.jpeg	100.00	f	t	0.00	0	physical	\N	\N	\N	\N	https://lumiere-a.akamaihd.net/v1/images/p_snowwhiteandthesevendwarfs_19871_806c8934.jpeg	\N	en	2025-07-21 06:21:06.632994	2025-07-21 06:21:06.632994	\N	35	5	t	6-8	3
110aa7d0-3402-411e-9c50-c2b39ccefd23	The Psychology of Money	Morgan Housel	9780857197689	2020-09-08 00:00:00	Business	Finance	Timeless lessons on wealth, greed, and happiness. The Psychology of Money explores the strange ways people think about money and teaches you how to make better sense of one of life's most important topics.	https://images.unsplash.com/photo-1544947950-fa07a98d237f?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	48.71	t	t	4.80	2847	physical	\N	\N	\N	\N	\N	\N	en	2025-07-27 22:16:43.352122	2025-07-27 22:16:43.352122	\N	\N	10	f	\N	\N
addf281e-3688-46a0-8c8c-483c5485ab45	Atomic Habits	James Clear	9780735211292	2018-10-16 00:00:00	Business	Self-Help	An Easy & Proven Way to Build Good Habits & Break Bad Ones. No matter your goals, Atomic Habits offers a proven framework for improving--every day.	https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	59.96	t	t	4.90	1892	physical	https://example.com/books/atomic-habits.pdf	https://example.com/books/atomic-habits-audio.mp3	\N	\N	https://example.com/books/atomic-habits-sample.pdf	\N	en	2025-07-27 22:16:43.620028	2025-07-27 22:16:43.620028	\N	\N	10	f	\N	\N
94971ccf-5494-4efc-9004-ea2ab5afb282	Beauty and The Beast	Author test		2025-07-18 00:00:00	mystery		Beauty and The Beast	https://m.media-amazon.com/images/M/MV5BMTUwNjUxMTM4NV5BMl5BanBnXkFtZTgwODExMDQzMTI@._V1_.jpg	25.00	t	t	0.00	0	ebook	https://www.example.com/documents/sample.pdf	\N	\N	\N	https://morth.nic.in/sites/default/files/dd12-13_0.pdf	\N	en	2025-07-21 06:10:54.105318	2025-07-21 06:10:54.105318	\N	18	3	t	6-8	3
c8154258-1dd4-4dc0-820c-e584a8732b23	The Seven Moons of Maali Almeida	Shehan Karunatilaka	9781787332751	2022-08-02 00:00:00	Fiction	Literary Fiction	A darkly comic fantasy that follows a photographer who dies during Sri Lanka's brutal civil war and must navigate the afterlife to solve his own murder.	https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	71.21	f	t	4.20	456	physical	\N	\N	\N	\N	\N	\N	en	2025-07-27 22:16:43.871858	2025-07-27 22:16:43.871858	\N	\N	10	f	\N	\N
e0ae5022-e7ba-4946-9a9b-04c4b38f2378	Sapiens	Yuval Noah Harari	9780062316097	2015-02-10 00:00:00	History	Anthropology	A Brief History of Humankind. From a renowned historian comes a groundbreaking narrative of humanity's creation and evolution.	https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	63.71	t	t	4.70	3421	physical	https://example.com/books/sapiens.pdf	https://example.com/books/sapiens-audio.mp3	\N	\N	https://example.com/books/sapiens-sample.pdf	\N	en	2025-07-27 22:16:44.124723	2025-07-27 22:16:44.124723	\N	\N	10	f	\N	\N
ad7e24d8-283e-496c-8439-cf67f8389754	The Little Prince	Antoine de Saint-Exupéry	9780156012195	1943-04-06 00:00:00	Children	Classic	A young prince visits various planets in space, including Earth, and addresses themes of loneliness, friendship, love, and loss.	https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=400	37.46	t	t	4.90	2156	physical	https://example.com/books/little-prince.pdf	https://example.com/books/little-prince-audio.mp3	\N	\N	https://example.com/books/little-prince-sample.pdf	\N	en	2025-07-27 22:16:44.374421	2025-07-27 22:16:44.374421	\N	\N	10	f	\N	\N
d4444560-c5b1-4c0d-b329-7fd098371db4	Good to Great	Jim Collins	9780066620992	2001-10-16 00:00:00	Business	Management	Why Some Companies Make the Leap... and Others Don't. Built to Last author Jim Collins discovers the key to greatness.	\N	56.21	f	t	4.30	987	physical	\N	\N	\N	\N	\N	\N	en	2025-07-27 22:16:44.629324	2025-07-27 22:16:44.629324	\N	\N	10	f	\N	\N
1d65ac4c-4c13-4c99-8178-3fcc30c893b8	Dune	Frank Herbert	9780441172719	1965-08-01 00:00:00	Fiction	Science Fiction	Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world.	\N	52.46	t	t	4.60	5634	physical	https://example.com/books/dune.pdf	https://example.com/books/dune-audio.mp3	\N	\N	https://example.com/books/dune-sample.pdf	\N	en	2025-07-27 22:16:44.88423	2025-07-27 22:16:44.88423	\N	\N	10	f	\N	\N
5bca323c-b166-4995-9620-64a7e259cb02	The Design of Everyday Things	Don Norman	9780465050659	2013-11-05 00:00:00	Arts	Design	The ultimate guide to human-centered design. Don Norman shows how good design is actually an act of communication between the object and the user.	\N	67.46	t	t	4.40	1234	physical	https://example.com/books/design-everyday-things.pdf	https://example.com/books/design-everyday-things-audio.mp3	\N	\N	https://example.com/books/design-everyday-things-sample.pdf	\N	en	2025-07-27 22:16:45.135738	2025-07-27 22:16:45.135738	\N	\N	10	f	\N	\N
29b25ea4-7e63-4c04-8eff-9929e65a6c52	Daddy Long-Legs	JEAN WEBSTER	124568	2025-11-03 00:00:00	non-fiction	Novel	A heartwarming coming-of-age story told through letters written by an orphan girl named Jerusha “Judy” Abbott to her mysterious benefactor.\n\nJudy is unexpectedly offered a scholarship to attend college by an anonymous trustee of the orphanage. The only condition: she must write him monthly letters updating him on her life and studies. She nicknames him Daddy-Long-Legs after glimpsing his tall shadow.\n\nIn the end, Judy discovers that her benefactor is someone she’s met before—Jervis Pendleton, a wealthy man she had grown fond of. The story closes with a romantic twist, as Judy realizes he’s loved her all along.	https://images.saymedia-content.com/.image/t_share/MTc1MjU4NTkxMDYwNTY3ODc2/book-review-daddy-long-legs-by-jean-webster.jpg	65.00	t	f	0.00	0	ebook	C:\\Users\\thraa\\OneDrive\\Desktop\\daddy_long-legs.pdf	\N	\N	\N	daddy_long-legs.pdf/preview	\N	en	2025-11-03 14:51:12.906483	2025-11-03 14:51:12.906483	\N	133	5	f	\N	6
\.


--
-- TOC entry 3524 (class 0 OID 16512)
-- Dependencies: 222
-- Data for Name: cart_items; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.cart_items (id, user_id, book_id, quantity, purchase_type, borrow_duration, is_gift_wrap, gift_message, created_at, gift_wrap_type) FROM stdin;
6ace2289-dad2-4db4-a9ed-06fd76cb7369	3	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	1	buy	\N	f	\N	2025-08-11 05:34:50.439126	\N
9261b307-a4ab-4354-a8f4-43737fcd9984	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	1	buy	\N	t	\N	2025-11-11 09:47:58.453436	elegant
166d6b6e-e10a-4cf9-9fd2-5cbdbc99dd42	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	1	buy	\N	f	\N	2025-11-16 15:28:40.672514	\N
6f962341-3c7b-4ac9-8bed-54887e1e6147	6	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	1	buy	\N	f	\N	2025-11-17 01:18:27.393734	\N
b4f969da-b813-43c0-85ec-070f5025dd52	6	c8154258-1dd4-4dc0-820c-e584a8732b23	1	borrow	1_month	f	\N	2025-11-17 01:19:48.061127	\N
\.


--
-- TOC entry 3525 (class 0 OID 16522)
-- Dependencies: 223
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.categories (id, name, description, icon, book_count, created_at) FROM stdin;
0e9ae1ba-ec97-413c-ba75-19996ca185d3	Fiction	Literary fiction and novels	book	0	2025-07-27 22:16:41.864396
b47b9a9f-4a16-4780-8423-4b11d0529c84	Science	Scientific books and research	flask	0	2025-07-27 22:16:42.122542
f4b9fdea-97a4-4c7a-9784-9ffdcd4dea1c	Business	Business and entrepreneurship	briefcase	0	2025-07-27 22:16:42.362414
443a693d-f97e-4362-ab10-c6832380fb2f	Children	Books for young readers	baby	0	2025-07-27 22:16:42.610411
30df64fe-74f8-4d2e-a767-92e72f9a2a24	History	Historical books and biographies	landmark	0	2025-07-27 22:16:42.859058
766e1c18-66ff-4b74-b698-0c6471af697c	Arts	Art, design, and creativity	palette	0	2025-07-27 22:16:43.102723
\.


--
-- TOC entry 3526 (class 0 OID 16530)
-- Dependencies: 224
-- Data for Name: comments; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.comments (id, content, discussion_id, user_id, created_at) FROM stdin;
03854144-6b6a-4536-be0d-c9b0bee7126d	2nd Test Discussion	71245770-8435-46ef-b531-11cfdeeae1f4	4	2025-07-21 04:05:09.244866
724995eb-415e-4cd8-8722-4ae859e46624	Test User Just Commented	cb402f04-5316-40c1-8e3f-511d4466ce7b	2	2025-07-22 15:57:50.426978
3f057127-49cd-4ca7-bb56-c5db835dc5fc	comment	d0bf1a6a-25fd-4c1f-9780-0f1ea54b5f32	2	2025-11-16 15:30:23.303651
fccd4236-8988-4c3e-8494-78382fb5672d	good job	d0bf1a6a-25fd-4c1f-9780-0f1ea54b5f32	2	2025-11-17 14:12:15.35861
\.


--
-- TOC entry 3527 (class 0 OID 16537)
-- Dependencies: 225
-- Data for Name: discussions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.discussions (id, title, content, book_id, user_id, comment_count, view_count, created_at, updated_at) FROM stdin;
71245770-8435-46ef-b531-11cfdeeae1f4	First Dis	Test discussion	fc599273-6a9a-43fb-a92a-28a6693e4626	2	1	2	2025-07-14 22:11:14.137862	2025-07-14 22:11:14.137862
cb402f04-5316-40c1-8e3f-511d4466ce7b	Second Discussion	The quick Brown Fox	0ecc3b4d-1138-4b40-9703-d275471e9429	2	1	1	2025-07-22 15:57:20.554472	2025-07-22 15:57:20.554472
a24e6d94-7bb8-4b21-b36d-d5023b2996a9	Best Book written	One of the Best Books ever written	94971ccf-5494-4efc-9004-ea2ab5afb282	2	0	0	2025-07-26 17:59:23.543817	2025-07-26 17:59:23.543817
8ecd0372-b650-4aac-a5c5-edcae5b1c741	Amazing Interactive Book! 	I really like this book guys! You can interact with the content.	ad7e24d8-283e-496c-8439-cf67f8389754	2	0	1	2025-10-28 15:24:10.201983	2025-10-28 15:24:10.201983
70addf12-dd49-4fba-a6e2-b0fb661931d1	LIKE IT 	NICE READING 	ad7e24d8-283e-496c-8439-cf67f8389754	8	0	0	2025-11-16 19:43:08.442392	2025-11-16 19:43:08.442392
d0bf1a6a-25fd-4c1f-9780-0f1ea54b5f32	Discussion Test	this is to discuss	29b25ea4-7e63-4c04-8eff-9929e65a6c52	2	2	4	2025-11-16 15:29:08.335965	2025-11-16 15:29:08.335965
\.


--
-- TOC entry 3528 (class 0 OID 16547)
-- Dependencies: 226
-- Data for Name: downloads; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.downloads (id, user_id, book_id, download_type, download_url, download_count, last_downloaded_at, created_at) FROM stdin;
06b2a1dd-87af-48b5-b9e8-5748a40a2cc8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	pdf	https://example.com/downloads/fc599273-6a9a-43fb-a92a-28a6693e4626.pdf	1	2025-07-14 21:46:42.63111	2025-07-14 21:46:42.63111
7fc44024-0ef6-47da-94d1-4851540fbb6d	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	pdf	https://example.com/downloads/ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a.pdf	1	2025-07-20 12:49:15.696767	2025-07-20 12:49:15.696767
c8fe3743-dd59-43f2-b944-90c4df2c77ee	2	48d74a45-0f6b-48d1-b292-d5a6b6f23310	pdf	https://example.com/downloads/48d74a45-0f6b-48d1-b292-d5a6b6f23310.pdf	1	2025-07-20 12:51:29.475219	2025-07-20 12:51:29.475219
30fd2628-40f0-4feb-bf2b-522ad6627d87	2	0ecc3b4d-1138-4b40-9703-d275471e9429	pdf	https://example.com/downloads/0ecc3b4d-1138-4b40-9703-d275471e9429.pdf	1	2025-07-21 03:26:43.424364	2025-07-21 03:26:43.424364
de3d6cc6-c0c1-41ac-8e50-509d9950bdb9	2	94971ccf-5494-4efc-9004-ea2ab5afb282	pdf	https://example.com/downloads/94971ccf-5494-4efc-9004-ea2ab5afb282.pdf	1	2025-07-22 15:53:41.738067	2025-07-22 15:53:41.738067
9dec3221-63df-4144-affb-15b9f35dcd97	2	94971ccf-5494-4efc-9004-ea2ab5afb282	pdf	https://example.com/downloads/94971ccf-5494-4efc-9004-ea2ab5afb282.pdf	1	2025-07-26 17:35:25.029714	2025-07-26 17:35:25.029714
77775b08-21f3-47ab-88e8-665c4fb6c679	2	94971ccf-5494-4efc-9004-ea2ab5afb282	sample	https://morth.nic.in/sites/default/files/dd12-13_0.pdf	4	2025-07-26 17:56:53.726	2025-07-26 17:51:10.952268
5cf72f33-f702-4713-9977-cc5f7b9ac949	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	sample	https://sapienlabs.org/wp-content/uploads/2019/08/AIWS-1024x715.png	2	2025-07-26 18:36:55.736	2025-07-26 17:53:09.189283
24755daa-c647-4612-9468-966750c608c7	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	sample	daddy_long-legs.pdf/preview	1	2025-11-03 14:57:36.380359	2025-11-03 14:57:36.380359
b6150e1e-d6cc-4059-920d-d51e94ed258e	6	ad7e24d8-283e-496c-8439-cf67f8389754	sample	https://example.com/books/little-prince-sample.pdf	1	2025-11-03 14:57:59.070843	2025-11-03 14:57:59.070843
d2534169-9038-421c-9a27-0ed05702db39	8	5bca323c-b166-4995-9620-64a7e259cb02	sample	https://example.com/books/design-everyday-things-sample.pdf	1	2025-11-11 09:49:37.174573	2025-11-11 09:49:37.174573
06d14af2-c1f0-46e5-bbb2-3cbe2777f38d	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	sample	https://example.com/books/dune-sample.pdf	1	2025-11-11 09:49:37.175261	2025-11-11 09:49:37.175261
22bd5ab1-a6b4-4391-9a56-d1b57d790a40	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	sample	https://example.com/books/dune-sample.pdf	1	2025-11-16 18:54:21.815587	2025-11-16 18:54:21.815587
ccc9d8e7-f59a-4185-8124-59fc6c27f20a	8	ad7e24d8-283e-496c-8439-cf67f8389754	sample	https://example.com/books/little-prince-sample.pdf	3	2025-11-16 18:56:07.541	2025-11-11 09:49:31.460357
b8ad4d49-682c-4c6b-bbb2-6a274d637c56	6	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	pdf	https://example.com/downloads/e0ae5022-e7ba-4946-9a9b-04c4b38f2378.pdf	1	2025-11-17 01:33:24.484458	2025-11-17 01:33:24.484458
\.


--
-- TOC entry 3529 (class 0 OID 16556)
-- Dependencies: 227
-- Data for Name: follows; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.follows (id, follower_id, following_id, created_at) FROM stdin;
\.


--
-- TOC entry 3530 (class 0 OID 16561)
-- Dependencies: 228
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.order_items (id, order_id, book_id, quantity, price, purchase_type, borrow_duration, is_gift_wrap, gift_message) FROM stdin;
a26098e1-b664-4100-9445-4c72c9147f8e	a83d2f6a-42da-4c87-83a2-3d0415b7c158	fc599273-6a9a-43fb-a92a-28a6693e4626	1	19.98	buy	\N	t	\N
cf990d5d-7994-404f-bfd3-bfaad6901980	c480d889-83d8-494c-924d-0434ea2c8ba2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	1	18.99	buy	\N	f	\N
009a184a-11b7-42fe-ae8f-52cfc739f42c	dd84dc2c-09b9-4cfc-9f5b-20c1e4e8b66a	48d74a45-0f6b-48d1-b292-d5a6b6f23310	3	14.99	buy	\N	f	\N
91d6d868-cb58-46bd-9d29-e4fd76042cbe	f00a17fd-7d52-4af7-aa46-d203272142a8	0ecc3b4d-1138-4b40-9703-d275471e9429	1	18.98	buy	\N	t	hi
d309ac9e-0e52-49cf-b0e1-583b06b997c9	9bf13695-7eb4-4a1c-83f9-dacc205853c8	94971ccf-5494-4efc-9004-ea2ab5afb282	1	27.99	buy	\N	t	\N
7e844af9-11b3-4888-9bfc-9c0178df93c4	277aa5ee-25e6-415b-a8e5-f10d8888a493	94971ccf-5494-4efc-9004-ea2ab5afb282	1	27.99	buy	\N	t	\N
9c1192b2-c7a1-4dbc-a958-11a1a1a89d47	9125262a-5861-4e8c-a811-609da7c74487	c8154258-1dd4-4dc0-820c-e584a8732b23	1	21.36	borrow	1_month	f	\N
6e62bfaf-4112-4dcb-80ec-64282defde04	9125262a-5861-4e8c-a811-609da7c74487	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	1	63.71	buy	\N	f	\N
\.


--
-- TOC entry 3531 (class 0 OID 16569)
-- Dependencies: 229
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.orders (id, user_id, total, status, created_at) FROM stdin;
a83d2f6a-42da-4c87-83a2-3d0415b7c158	2	19.98	completed	2025-07-14 21:46:42.471205
c480d889-83d8-494c-924d-0434ea2c8ba2	2	18.99	completed	2025-07-20 12:49:15.540154
dd84dc2c-09b9-4cfc-9f5b-20c1e4e8b66a	2	44.97	completed	2025-07-20 12:51:29.321944
f00a17fd-7d52-4af7-aa46-d203272142a8	2	26.87	completed	2025-07-21 03:26:43.257531
9bf13695-7eb4-4a1c-83f9-dacc205853c8	2	36.78	completed	2025-07-22 15:53:41.143317
277aa5ee-25e6-415b-a8e5-f10d8888a493	2	36.78	completed	2025-07-26 17:35:24.53483
9125262a-5861-4e8c-a811-609da7c74487	6	93.58	completed	2025-11-17 01:33:23.62995
\.


--
-- TOC entry 3532 (class 0 OID 16577)
-- Dependencies: 230
-- Data for Name: recommendations; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.recommendations (id, user_id, book_id, recommendation_type, score, reason, created_at) FROM stdin;
\.


--
-- TOC entry 3533 (class 0 OID 16584)
-- Dependencies: 231
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.reviews (id, user_id, book_id, rating, content, created_at) FROM stdin;
\.


--
-- TOC entry 3534 (class 0 OID 16591)
-- Dependencies: 232
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.sessions (sid, sess, expire) FROM stdin;
h5xTZK9cU3TgTgJ9_aaMcU25XGwZGOqE	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-27T00:23:57.503Z", "httpOnly": true, "originalMaxAge": 604800000}}	2025-11-27 01:03:36
YqP2vWVcg9wZSbclTY1Xls_nCFeMZa7s	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-26T19:00:23.839Z", "httpOnly": true, "originalMaxAge": 604800000}}	2025-11-26 19:00:24
0rC0bYGSkcDZeIi6nQwlCfLoU1AHkbfz	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-18T09:41:19.952Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": 8}}	2025-11-24 13:47:07
4hNfs19-hJWUEmyMGUbP5COuzjCGFNjL	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-23T14:38:13.087Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": 2}}	2025-11-24 14:21:36
BDE_p19WsDpJsTp_LL5RuQ6LS7dJXthf	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-27T15:39:28.542Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": 6}}	2025-11-27 15:39:33
Jam3h_atHmPz9_A0M6y2OcHpPFOL-fnH	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-24T13:50:16.411Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": 7}}	2025-11-24 13:54:48
_LrzDkKZ36VoNfv4LKa4RmhQmWyU7XOW	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-24T14:18:06.446Z", "httpOnly": true, "originalMaxAge": 604800000}, "passport": {"user": 6}}	2025-11-24 15:27:20
Ad6w8a7VLa3VBoPa5YU6v6oiYPHMouPL	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-27T00:24:00.183Z", "httpOnly": true, "originalMaxAge": 604800000}}	2025-11-27 00:24:01
PkUgjpsWVca2B_huyCXuVH6Xg7s9TGCM	{"cookie": {"path": "/", "secure": false, "expires": "2025-11-26T21:08:43.989Z", "httpOnly": true, "originalMaxAge": 604800000}}	2025-11-26 21:08:44
\.


--
-- TOC entry 3535 (class 0 OID 16596)
-- Dependencies: 233
-- Data for Name: user_preferences; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.user_preferences (id, user_id, preferred_categories, preferred_authors, preferred_format, rating_threshold, price_range_min, price_range_max, created_at, updated_at, preferred_formats, reading_goals, notification_settings) FROM stdin;
43511751-d112-444d-8f96-224ae153b78b	4	{History,Children,Fiction,Business}	{"Yuval Noah Harari","Emma Thompson","Shehan Karunatilaka","James Clear"}	\N	0.00	0.00	100.00	2025-07-21 04:04:42.278976	2025-07-21 05:09:12.587	{physical,ebook}	\N	\N
9ad954af-7df7-47a0-831f-282c7d200be5	2	{Business,History,Children,technology,mystery}	{"Morgan Housel","Yuval Noah Harari","Jamal Writer","Author test","JEAN WEBSTER","Emma Thompson","Antoine de Saint-Exupéry","James Clear","Shehan Karunatilaka","Frank Herbert"}	\N	0.00	0.00	100.00	2025-07-14 20:03:07.415355	2025-11-17 14:14:38.26	{physical,ebook}	\N	\N
a2b02327-eaa0-454f-9a3a-7567d14849e9	3	{Fiction,romance,technology}	{"Jamal Writer","Frank Herbert"}	\N	0.00	0.00	100.00	2025-07-21 06:08:13.783911	2025-08-11 05:35:08.716	{physical,ebook}	\N	\N
59f20e21-00e9-4821-b7c2-09d859ffebfc	8	{Children,Fiction}	{"Antoine de Saint-Exupéry","Frank Herbert"}	\N	0.00	0.00	100.00	2025-11-11 09:45:20.502226	2025-11-16 19:42:42.45	{physical}	\N	\N
7ea56d88-0e11-458a-ad61-06c212f9c321	6	{non-fiction,Business,Fiction,History,Arts}	{"JEAN WEBSTER","Shehan Karunatilaka","Yuval Noah Harari","James Clear","Jim Collins","Don Norman"}	\N	0.00	0.00	100.00	2025-11-03 14:53:20.374587	2025-11-17 01:20:36.411	{ebook,physical}	\N	\N
\.


--
-- TOC entry 3536 (class 0 OID 16607)
-- Dependencies: 234
-- Data for Name: user_reading_behavior; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.user_reading_behavior (id, user_id, book_id, action_type, interaction_score, time_spent, created_at) FROM stdin;
04dc3bb8-01d8-48c4-8e61-7b877750baab	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:11.146856
57fc2961-8ef1-486c-b82d-bdd9b629dde7	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:11.157689
3091450d-0281-44b7-94dc-a973121324a0	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:11.84029
e61fa38f-be07-4692-b3ae-9c0e43c89b0b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:11.841444
c636aae9-628f-444a-95ca-b29090d16d18	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:11.842812
758a9050-ff4a-4789-80a7-95edd5948f7c	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:12.029069
58477bc8-1bd1-46c2-b05f-ed1b33e41824	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:12.158803
3032de46-04cf-40c9-9ba1-922d949fba2a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:12.16705
51f7e8db-1c36-4ad9-8225-64cc386d4648	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.048323
19656584-dc75-43b3-af17-293c4e3801c7	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.055932
d505f6c2-b37c-4f44-9cd4-270de3c5d596	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.063831
50831ba5-0dfd-43b7-bdb8-61614db389f4	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.333453
d9418ea0-c661-4e1f-a747-4bb76700fed6	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.581663
91b5e9ca-e2fc-4cb7-9c98-d02265418d93	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:13.600433
905d996f-0889-451d-a0f9-b6c5f75052ac	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:14.670503
7032b057-b6ce-463b-9fc1-9601e6827071	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:14.706645
62abc7be-dae7-4630-a560-34aa4d80625b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:14.72482
f8570562-5bc3-4c13-bc79-ec571c8ed480	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:15.046261
9f6d6c0f-be46-46aa-8deb-37e4a57c47b8	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:15.441265
bc7cfa0c-6a80-4ad2-baa1-64fa6791222a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:15.441139
594068af-9871-4db9-980e-5138d7c1cde5	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:16.704121
4fa9cd23-d310-4b04-a4b7-70c93854a9c7	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:16.806044
73ca66bc-00c8-46d9-8d7d-a032190f5ec0	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:16.832855
f44c0231-7a73-404f-bc82-3596bf668dda	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:17.24101
8e79a771-e649-495c-a5fa-0183b9a40d77	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:17.748634
81a947dc-5a4a-4795-b74b-9affca340fbe	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:17.7497
435ae4b5-c735-49af-a108-b3c5cdc70596	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:19.109124
41fc8bc6-598a-4c21-8b9f-88ed184b6616	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:19.310579
8430229d-40dc-4918-9695-90f42f25fcbd	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:19.352056
77792a40-d6e5-4998-a6a6-5c52dc6aaf83	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:19.839364
36808c04-a3e7-4a47-bea0-bb046ee6c1e3	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:20.481297
19abebbd-4b2b-4ca7-97a9-aa89970a6670	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:20.500701
bbecf892-f4af-4351-a229-184aaeef804f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:21.978379
296d25c9-0d4a-4a89-a098-bfd52011b3b5	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:22.219497
657dd35b-f669-4b44-90b6-ed833934fb43	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:22.298861
d8d0217b-48b7-43a6-98dc-72805ba87f3a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:22.844086
af451013-4d1c-4634-aa4b-acc786c62b54	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:23.598999
b5fcc567-c4c3-4fc5-b428-f71221334c49	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:23.750499
44393968-c1b9-4cda-bf03-f30843ba471c	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:25.262602
5a4e2336-8c56-4251-a235-387801595c7c	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:25.545534
a547c36e-457f-4312-bd7f-c18c36f11dcd	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:25.703056
98af70a9-8112-4f58-82e3-b611bd06adaf	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:26.276848
12dcb3d9-6c7d-4b25-b004-b095fcad7279	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:27.172472
0cc1a6c7-bffc-4772-b0fe-c219910c883a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:27.338854
3be8f2d1-6e9f-43b8-b63b-eeca40b4cd52	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:28.97819
03df2de0-8fc2-4025-991c-bcc9386bedcf	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:29.277801
f5a8c078-3dc4-45e9-9ba7-dc95574d609f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:29.519172
cee81ec9-c666-44fe-9707-06903b260653	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:30.155099
9992832f-8db7-421b-bb0b-d5737febdc91	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:31.202283
a80bdd13-7e2b-4561-85ad-90d4b4636405	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:31.415293
67580dbe-5e6b-4d98-8e61-e1cfc215e850	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:33.108427
a7d60421-2834-4a9c-b6ba-51e34bff1ebc	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:33.46209
990b09f4-829b-4064-a680-8aeb6e022268	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:33.825003
b7de7b6d-3af0-4700-af2c-3f731fb075c5	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:34.543347
fbf4e809-eaa8-4db7-a610-f1a77480eb72	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:35.709733
167b1f3d-0756-42c0-a3ff-7bd3f97b6d73	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:35.872572
c0f92232-664f-40d3-928d-9154f2d3b2fc	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:37.609177
64b1af91-4d57-40e8-9934-23f2b1108080	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:38.127445
bd998cdd-655b-4d19-976b-67df2407a14b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:38.491477
24f3bf82-7b8d-42c2-82ba-a2088ae4b3d3	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.532613
e18b89df-70f9-424b-b82f-44eb8e0b8abe	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.540525
b27c48dd-db6c-40c4-8a2d-9104f00b9dcc	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.541562
7786b51e-0200-4f9e-8b4f-6b8ce59ac0d9	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.543254
99a5cc0a-2b39-4e8d-a0ae-e25395149b9b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.544156
fdcbd5fc-aca0-495a-bb33-ba6459838ddf	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:01:41.544885
e15e8c8e-9e47-4b8e-9377-1dfa5f0db96f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:00.722059
ba9bf1e0-d2e4-4839-bf32-0a7615fd8c63	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:00.758315
ab6ff7f1-285d-46b4-95c6-db9cdda61b65	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:00.7601
849acbcf-ed9e-4457-8bb0-140cc767ac88	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:00.765521
21a10934-f4d9-4ebe-8707-a88795c9e7d9	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:00.967784
6177eaac-8eb8-4820-b23e-4e9fb9333601	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:01.191337
8505dd45-31c3-42df-83b7-80aa684c1d91	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:06.529624
ebfaa287-46b6-4bc1-aba6-e807e8502460	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:06.74313
c913621d-981c-4944-b7f6-cab620e20f4f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:06.754195
8b88607a-75e4-4698-accc-26da9fda0f39	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:06.753261
3090b8d2-918e-4d93-87b1-a9805140e684	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:07.109202
a246c68b-ad53-42c8-817f-c56716bbf81b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:07.371908
7b7068c4-1596-498a-8aa1-858ea98c21a9	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:12.65403
2cbf0706-53f2-4b2c-a5f9-a86d97da49b6	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:13.093413
5016607a-c48a-4293-adda-4b04006a70a5	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:13.152602
02e9cc75-a650-49f5-acdc-47ce79670f9a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:13.221686
d49039d5-b681-4347-bb87-1a41ed900b34	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:13.490716
6fd7cfca-7b42-47ab-9c6c-119761223540	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:13.960206
bdb7839f-9f60-42d6-a189-c8767af1a054	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:19.213368
49ed761a-5ad6-433a-8330-f3cc5ba2da44	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:19.653578
0f09ca48-ef75-47c3-8005-6d330e83c84c	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:19.855378
fd6cc5a3-bf29-4a08-a76b-3e36213b9f4c	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:19.935841
2fd42561-65c7-40c4-a2e0-86d1639166ec	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:20.492437
8337e88a-0c9e-4834-8905-1bdeb07f617b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:20.927914
e42b3eea-dd4a-414c-a8a7-f19a619a1609	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:26.205171
05a36c89-d799-461c-a25e-cf1409f8ab14	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:26.935105
d11b40f2-11fb-4fa9-9c83-f24d05035201	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:27.017876
aefc4dbe-f074-429c-8aae-e97864100c16	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:27.024503
e1baaeac-7286-4660-9b87-22c772f9c0cf	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:27.763244
486b320b-c1a3-43b0-89cf-0a6fdfc41501	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:28.325767
cd15209a-2501-4f3e-9e32-7d6fd44b701f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:33.668966
564a82d4-3f85-4ad5-b72d-df26b490f05b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:34.597168
a412e615-15a0-467f-acc4-4e43e93ac628	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:34.619408
e2304cc3-d7e6-4dc0-a1b2-4bfc064b6667	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:35.319995
f3f8aeda-6b03-48bd-b990-e0c5e23d1961	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:35.389269
5e23c5ea-f888-4ee4-b200-abd204758a34	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:36.407952
35236ef2-9b6d-4a62-aec5-d9b41b1f6572	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:41.786125
dc55a023-565d-431c-b6a4-4979da4d1e3f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:42.633744
39dddfb2-6102-4ffb-bb7f-c147a5a6ff0f	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:42.928956
54f3feb4-a0c3-40f0-ba0d-929b03fe1fe8	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:43.236371
85f6d86c-618d-4df3-b6b8-7a49048b767a	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:43.858083
e5820b43-9b57-47d1-84c7-1ad6187aefdb	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:44.654034
fb829aaf-1274-48b2-bd6e-7e5ebc1ad799	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:49.979408
886467d0-5138-41a4-86a1-bef997c71863	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:51.06236
af13aad9-0aea-4305-bf87-35fcd8a1eae6	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:51.42746
20f4d5d5-abae-42ce-a6cb-2513dc9243e3	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:51.563506
acd5b750-5fff-4d5b-9daf-f9f707a7a743	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:52.655886
75ed9394-1bb1-4cee-85c8-aef128f0ebe5	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:53.441814
97746561-e907-459b-a584-a44f122bea78	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:02:58.734583
807d8924-e04a-4227-b969-05145cae9613	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:00.139399
02974e94-ab17-49e8-9402-bd5edc2fa720	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:00.228631
99a99243-90b4-4322-851d-a499ce8d5759	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:00.867963
d9655e1c-9770-4676-ac7c-ae4bc142ac45	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:01.888255
61d30984-7a4b-4f38-9cc4-8942c13877ca	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:02.61651
6fb3c8ec-61d2-4ccc-97d2-38a4bc14eac3	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:07.903709
2e43a82d-f562-46cd-bc2e-b1dc681f7fb2	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:09.35998
f6ae9b54-c132-446d-96db-d28884065f87	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:09.556889
17a5de69-3ca2-4b76-b5fd-34425a55722e	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:10.085175
a66f5c80-a496-4d0b-aa8e-d3ff3045b2b4	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:11.216397
a9751ffd-5b69-4936-959d-7cac68c1a085	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:12.02842
c7e76013-cd26-4296-ba2c-7e0d1328413d	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.212689
dabb6f3a-876e-4073-a29f-9d11f7142804	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.455449
3ec3c92f-ce5c-4af0-ba89-9369e2e88e63	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.491995
657c6192-e619-4798-a345-a3fe4fb29894	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.502562
92b3289c-ad00-4c1f-ae1a-3c515c71fcf1	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.668931
54b5c335-d097-4260-8b81-1ecb3fd2fc23	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:35.897837
2bbb9a6e-2906-4a82-ae90-6f616586358b	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-14 20:03:52.069924
243f6214-5a3f-4a65-808e-7d84bae40236	2	0b1dc343-948e-4f67-a973-dfe8240538b1	time_spent	1.00	12	2025-07-14 20:04:04.739913
4648d630-a934-43ff-ade2-e62ca7e9c753	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-14 20:04:14.472959
21ca31d8-f8c6-4921-97b4-f2a651312dd0	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-14 20:04:14.699543
ba9b863b-5406-41f4-82a4-da46b243cf96	2	0ecc3b4d-1138-4b40-9703-d275471e9429	time_spent	1.00	21	2025-07-14 20:04:36.665895
82a7d1ea-e01b-4637-9ad2-65426c4db687	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:18:10.716867
5650e875-e915-4b51-9370-817aded48051	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 20:18:10.729478
7f3db735-f796-4418-b736-f77f787fab9b	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-14 20:20:34.584575
34f05fe0-3dab-4dd9-b32f-30d7834b4f71	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-14 20:20:35.067235
58a5901d-6be8-4071-8b61-3dfa31d47ac8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	98	2025-07-14 20:20:36.832095
755302b4-3037-4ea0-a3c7-25c4991684d3	2	0ecc3b4d-1138-4b40-9703-d275471e9429	time_spent	1.00	18	2025-07-14 20:20:52.964382
70549f3b-59ac-46c1-8495-60951ad32886	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:51:40.458416
a0d41e9c-2f5c-41b8-9223-60827d89a612	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 20:51:40.674834
98266848-2d94-4173-9fd9-7271f45f0faa	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:51:55.428226
4060cae9-5320-4141-b0cd-1f99ffaf0f99	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 20:51:55.888365
0870e811-6a7b-4267-a374-18c99a505cd0	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	114	2025-07-14 20:53:35.465319
6548c7f1-8e14-447a-9c97-ab1bfc1d6cae	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:35.466443
d64f5a50-96e8-4c4a-96b0-05be5f9210d3	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	100	2025-07-14 20:53:35.533569
6d74a823-1708-4f0d-ae75-018031403ebb	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:35.558754
0d4e3017-90fb-4339-8973-7a79b5e03e34	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:40.454808
3e3db957-481a-420f-9d0e-2eaa231b808f	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:40.480762
63c7efa0-24af-4e93-a65c-4d28951958c0	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	15	2025-07-14 20:53:56.415504
5412fb84-6e2f-46ed-af81-42caf5c0274f	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:56.416036
15725d59-6bb8-43b4-bb8f-d006c56fe69c	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:53:56.895537
0c736771-fefd-4e2d-86d2-4cb70e76e48b	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	15	2025-07-14 20:53:56.915513
a4b25a8d-1e70-4f7e-a86c-63b2edc51547	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	8	2025-07-14 20:54:05.50507
398a0f02-4f9f-4782-8785-160cb647a112	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:54:05.520576
6a7edc37-121c-4e14-8118-a5f5a9a3879f	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	9	2025-07-14 20:54:05.582781
446c3931-51b8-4428-ab12-8446ca5ae0d9	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:54:05.583803
012c2cd2-5beb-4c89-840d-78b5f6d953d8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:55:34.280363
4b719420-6868-44d7-b645-cb1628745e33	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 20:59:23.227294
46d76310-6e91-429d-9b5a-9e8b6b8545c4	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 20:59:25.188069
a7f3e524-09a6-42ee-96ea-505ba6995dce	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:08:14.516851
30d2e9d7-6c65-4c10-bd0c-6e9ebbc3d738	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:12:27.683455
3c4b97b7-20fe-4bb2-b345-67aadb18b5b2	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:30:59.940139
efc32b04-eb68-4be6-a294-c4cee67abf9b	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:30:59.937402
9fe5dcdb-268f-4bf8-94e9-4c9e5d310d6d	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:32:48.96029
62612264-ec06-4a93-9fbc-f4dd814da8ab	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:32:48.977674
53126382-f992-4102-a512-016adefa5c84	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:43:09.852086
f817f63c-d275-4b44-b294-76735654e1f8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:43:10.267544
10f02b81-18b6-40c1-b3ae-a321425ebdd8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:47:21.451629
b903dc23-dd99-4716-ba05-bd55f77a3ed1	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:47:21.462365
dc3857e0-a0d3-4ca6-9a6b-6c5a62cd2987	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:47:40.65079
73fe9287-4cf4-4872-8533-ebf9a3b232f4	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:47:40.654903
4015bc15-a05e-42bc-bb69-b19d7958ef79	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:47:57.337322
6cf7cdbb-93b9-446b-8aeb-8c3f220b1b30	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:47:57.356336
64f4f595-242f-4db5-b632-4a537e7d25d1	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:49:05.689677
73edf7dd-5df5-4124-84ac-fab45d47501a	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	68	2025-07-14 21:49:05.751301
4552da12-0224-45bf-bd56-1ed390f8ae01	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:49:33.676206
3e7937b5-be6e-47f0-bef7-cecb3313789f	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 21:50:30.952835
c0dc1ac2-9632-4212-bea8-eea1f3397b7a	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 21:50:30.963616
b3b0bc23-7dd9-4695-8587-9aae1181440a	2	fc599273-6a9a-43fb-a92a-28a6693e4626	audio_summary	1.00	0	2025-07-14 21:50:34.033462
07e8a90d-3ca1-4d36-9d4c-205d5897a884	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:04:41.507463
c9dd1d46-a6b1-413d-aeca-8c424e4c6290	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	851	2025-07-14 22:04:41.509159
fc64e362-8a66-42be-af10-c568b2dfc1cd	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:04:44.607128
2af1b3fb-47b5-4a2c-a2f5-175e6a36f90e	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:04:46.475341
3f54483a-cb8f-4f62-ac5f-d642808b0b86	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	13	2025-07-14 22:04:59.541887
6eea80e8-c12d-429f-9949-7771eab73ebf	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:04:59.556226
6350c034-8b1f-4d6b-a040-a128c805b659	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 22:05:45.105716
d96dd820-a136-414e-a48b-f2c8745bd089	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:05:45.115
7092c50e-e2b3-4427-82cb-74895295abfe	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 22:10:26.743085
b73882bc-7775-4c0f-a2b4-295c6f3495f2	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:10:26.744342
9be75e2f-6adc-4b4c-93d4-ef3680c58c02	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-14 22:13:43.258834
3d9a28d6-b0b5-42e2-b691-da4ea63367f1	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:13:43.278273
3cb866a3-99d0-4b82-8e15-8a440681e6a8	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	10	2025-07-14 22:13:53.101473
12f7a38a-8101-493f-9e40-46ba7b98e738	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:14:06.962808
39a168cb-6d02-47e8-b8ad-a94179500124	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-14 22:14:33.21086
30a17711-e946-42dd-8b79-e00d61d35d3c	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-20 12:08:42.773735
32053d8f-5d94-4f85-a9ba-d25a58434e24	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-20 12:08:42.782105
29f9abc0-1cfd-404d-818f-9373628b4bc2	2	fc599273-6a9a-43fb-a92a-28a6693e4626	audio_summary	1.00	0	2025-07-20 12:08:50.512038
d7f855bc-9c68-4666-9f46-059ffc6f361e	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	66	2025-07-20 12:09:49.446607
8177d21a-ede6-43d9-b2c8-402ae724420a	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_book	1.00	0	2025-07-20 12:48:56.914004
9e2675b2-178b-48ea-9ebd-c4c61dfa5ff9	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-20 12:48:57.454213
06733bdc-a6d8-476e-808d-4fe61b2ac4d8	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	time_spent	1.00	47	2025-07-20 12:49:44.746737
8c34aaa0-49a8-402c-94f8-96e0b072f8fb	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-20 12:50:21.381967
1fe2f71b-3e3f-4c22-820d-6a3f6537f2ef	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-20 12:50:36.472503
cc80643a-5a59-468f-b0b2-1592355b1fa8	2	48d74a45-0f6b-48d1-b292-d5a6b6f23310	view_book	1.00	0	2025-07-20 12:50:52.197814
02403558-1b9c-4b18-819a-8af90f7b7d3a	2	48d74a45-0f6b-48d1-b292-d5a6b6f23310	view_detail	1.00	0	2025-07-20 12:50:52.652378
9e63fbc9-d354-4bdc-a643-702853e2acad	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-20 12:51:57.903583
872218ae-b6b6-479a-8296-4c34558307d2	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-20 12:51:57.907523
6e362039-59f1-4f80-9cfe-73dc8abd3644	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 03:36:13.606112
63d2723f-44a1-460e-a78b-6c0b0183e77e	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 03:36:14.1197
5c3cadcc-c110-4bf0-9690-4a7fdc17b920	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	18	2025-07-21 03:36:30.009305
2b352c05-6c71-493d-bd67-74897d2bf901	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-21 03:36:50.73152
47eeb7f1-82b2-49cd-ae87-1b6cf5ce5d31	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_book	1.00	0	2025-07-21 03:36:50.977675
e29946b6-7d23-432b-8ca4-53ad675d22f4	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_book	1.00	0	2025-07-21 03:37:37.462266
b629b9af-73d8-4754-9c69-f90de2f557d4	2	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-21 03:37:37.463091
10ee3421-47c5-413a-a872-4c9586ec5025	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 03:37:50.190527
1cb2eeb1-fdef-4c30-b4e8-06dac393fa05	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 03:37:50.204822
7c0a500b-29ca-48e0-b0ab-015e649ca471	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	36	2025-07-21 03:38:26.935655
84234ab2-4112-4b94-be13-431b9a674290	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 03:38:37.052941
fa461ae9-8548-4d80-b236-841970e90fd3	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 03:53:34.072538
827eafa5-86d3-4c0e-95d1-023d0e207a2d	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 03:53:35.358307
b7abde8c-fed2-43eb-a7c3-6551c8dfab3f	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	12	2025-07-21 03:53:41.583917
ef715b7a-ef3e-4c9f-aae6-9a5cccc9e548	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 03:55:25.675565
754e225a-7fc3-4e0e-8449-e4379ee32e1d	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 03:55:25.676558
43fcf18c-f9a5-447a-9d96-1fa3c7ad9c7c	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:02:23.817305
0d90c1e0-462b-4ad6-a48d-40f1e1f8b025	2	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 04:02:23.997873
a0235709-54ff-4ef8-a14f-85875ac4473d	2	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	7	2025-07-21 04:02:27.786315
033cc7de-eb57-45e6-b47e-ab9ad9297ed4	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:04:41.910932
da2e8f86-7431-4760-85dd-1c102abe6ab2	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 04:04:41.921935
a98fa433-6606-479d-b81d-99ae0f86fc09	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:05:25.782909
fd493343-0dfc-45ce-a274-d8b5e3b0e4bf	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 04:05:25.78399
e27348da-004b-4929-97c2-1abf55f37d39	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 04:18:02.724568
f0e56aa5-c32c-4bc5-ba7f-b111193f079b	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:18:03.166844
e37e23d0-9903-4bfa-903e-4461de10acf9	4	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	15	2025-07-21 04:18:16.869463
0a55cb6e-0662-4ad7-80d3-7085f483be27	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:22:45.982989
faa4e038-2c01-45e5-8cac-d9d87f4fa699	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_book	1.00	0	2025-07-21 04:22:45.994665
9dcc955f-3e82-43e5-8aa0-8568ea937ebc	4	fc599273-6a9a-43fb-a92a-28a6693e4626	audio_summary	1.00	0	2025-07-21 04:26:02.750705
140ff2dd-ddb5-480b-b74f-448b8f89bdb0	4	fc599273-6a9a-43fb-a92a-28a6693e4626	time_spent	1.00	214	2025-07-21 04:26:19.83484
80b403d7-f07d-4c3d-b7f6-58af12e3edcf	4	fc599273-6a9a-43fb-a92a-28a6693e4626	view_detail	1.00	0	2025-07-21 04:26:19.836933
590d0260-b22f-4ca2-bbec-f4b10975090c	4	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-21 04:29:34.265547
4c8a52a0-e078-4bfa-9e68-e234110cfd40	4	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-21 04:29:34.267616
5b624974-8fcc-4feb-85f8-a556044e9036	4	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	82	2025-07-21 04:31:00.70467
2dfd0d16-10fd-4b21-a5c3-67e73b424b76	4	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-21 04:31:21.070475
8c4e34f8-6cbb-44f0-8adb-2a2fcc48b5fd	4	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	561	2025-07-21 04:40:44.866297
4f1b6bdd-4ec0-46a3-952d-0a608a67e2f3	4	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-21 04:47:55.906115
84bf5d5a-f257-41fd-b61d-d3e07ecea647	4	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-21 04:47:56.138495
3df8864a-cefe-4ccb-a724-214865e2d9c7	4	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_detail	1.00	0	2025-07-21 05:08:42.581602
61a81498-6aa5-48b7-aed5-21b9fadbca71	4	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	view_book	1.00	0	2025-07-21 05:08:42.671379
ff2040ce-601a-4fb7-879f-82af93cd2b0e	4	ec39d0bc-f7b4-4653-82f3-ee3fdb1f439a	time_spent	1.00	29	2025-07-21 05:09:10.753736
9d12811b-5701-43bf-8cac-ce389a40d1ef	3	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-21 06:08:13.395716
68286e7b-d5a3-46c5-b70d-f00a81c055f8	3	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 06:08:13.379353
15f1c2d4-5f99-4e5a-a242-4a2ca96cff75	3	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	16	2025-07-21 06:08:29.517968
f9cce690-3e7b-4fdb-a4cf-6bcf8fdf2be8	3	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-21 06:21:46.140403
9b76b32f-090a-4d44-8152-db16b0cb3dcf	3	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-21 06:21:46.589092
20107443-1795-4664-8694-a2d6ff8895f8	3	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	37	2025-07-21 06:22:24.520653
daaa056b-ba65-4ae7-abf6-11f5d4b22d04	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-21 10:22:22.288601
65a849ee-ec59-4815-945c-a886ee1a229d	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-21 10:22:22.286291
858a2718-d765-4999-ab02-5a8318a86f81	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-21 10:22:31.980861
d7d46d3e-cf78-4ab7-8301-b6f3a6a8e192	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:10:25.850038
c4546d9e-e4e1-4a80-87fe-eb6c6bd45280	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-21 11:10:26.086597
df2ef2a6-8fc6-44ea-b73c-4b93e3adc518	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	7	2025-07-21 11:10:33.036319
0720e2cf-14d3-4ceb-875b-fde5c2ba710f	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-21 11:10:57.316835
8c80d432-1178-4b63-8a93-9c37d5cec19c	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-21 11:10:57.38682
f41f0939-971e-4744-841c-40ff9e610ddc	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-21 11:11:05.889977
1ae44e88-f46a-4ca4-b928-3b8599e85a3b	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	27	2025-07-21 11:11:24.189145
8376cb05-3286-4cc7-a584-60b3d140eaf6	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-21 11:17:23.270532
0c04ef97-9f81-4c34-b36c-0a227cba5504	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:17:23.285001
5b88104a-e00b-4237-8420-629a4f0d535a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:17:32.304901
10f3c707-d310-4762-a45a-d1061d83ff43	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:17:44.82286
b441fe0c-5010-417b-993e-8be76bbd929d	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:19:35.928122
1d2ce6a1-bdce-4da1-a60d-4c230594718b	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-21 11:19:35.929173
58e90274-8e40-4eff-ba49-4cfe1f2cc3c2	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-21 11:19:44.976328
7e885a1a-5b5a-447b-b9bb-aca5a0f7d192	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-22 07:12:50.390694
f55b2ac4-a160-47f9-bf1e-89ac372fcf22	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 07:12:50.875924
ddf6cfce-fc8c-48ca-a9e8-88232ee50b10	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 07:15:18.776608
b7dca968-9217-43df-8db7-118999e08044	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	332	2025-07-22 07:20:50.980199
8a86e7ef-bc2e-426c-8a67-20f9aac1d0a6	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 07:20:51.733995
41473e48-9035-4c50-9279-3aa0616f89d0	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	468	2025-07-22 07:28:42.258442
06c1e9fb-eeed-47a4-a929-4ffb4d6930ac	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-22 07:28:55.752203
5f3a7d2a-0fa4-43f0-96f0-25ae8eca44af	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-22 07:28:55.7635
3552bc20-a884-428c-be0c-ca743ff02d85	2	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	25	2025-07-22 07:29:18.942976
ca337e53-e7c3-47ce-85be-5d96bf085199	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-22 07:29:23.917479
00c5ddc7-677b-4852-95a4-7d29710c1619	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 07:29:24.667843
de42abac-4148-4ea6-8823-1cffafe0d580	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	1214	2025-07-22 07:49:41.330466
f309b2fa-d261-4d69-bfa8-504f1703219f	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-22 11:15:57.627307
c4f31828-c579-4144-98f0-dd154495ad78	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-22 11:15:57.627498
5a722c8f-9e1d-4725-90b4-7b63861ce602	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	2290	2025-07-22 11:54:08.552515
bfdf2227-cb39-4b22-b33b-dfcaef1d80ef	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-22 15:50:36.423213
6a528726-4b69-4a28-9f01-ac76187f896a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-22 15:50:36.553033
77e8cabe-e0db-4618-8b63-bd0697f9af01	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	8	2025-07-22 15:50:41.241464
1c2f2614-e752-4cde-a6f9-2ca9e5fd6927	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 15:50:47.105248
c2271a00-619c-433d-9db5-8255de0e08b1	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-22 15:50:47.578215
2d51d63c-7b14-47b8-b759-748836714a0c	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-22 15:51:00.838464
0a542bea-52a7-45da-b8bd-512083373ea8	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 15:51:59.964017
6b6a6212-5af0-406c-b80e-58e29a8c31d5	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-22 15:52:16.098108
00f91452-f9ec-4de3-9ab3-fa43ca99cc0a	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	42	2025-07-22 15:53:00.161581
459f85db-b8ae-4bd0-9730-61a5cfce59ad	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-22 15:55:22.675251
941535b5-0ee7-4eed-8e81-3f05a76f2926	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-22 15:55:24.384369
d083ffec-d05f-40c1-99f1-f6062bf51e9e	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	8	2025-07-22 15:55:31.382348
ddef1f53-93f0-4e21-a99c-14805b7e1a52	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_detail	1.00	0	2025-07-22 15:55:41.686694
407f8887-689c-4004-8aa2-5fad30d20ac8	2	0b1dc343-948e-4f67-a973-dfe8240538b1	view_book	1.00	0	2025-07-22 15:55:43.038294
11171db8-4c47-45b9-90b4-0b046b171d9f	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-22 15:56:37.7179
66665ce9-59c3-449b-b46b-fac98c385f82	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-22 15:56:45.774432
05603f62-55b4-4200-9bef-663c55e1bd6c	2	0ecc3b4d-1138-4b40-9703-d275471e9429	time_spent	1.00	8	2025-07-22 15:56:49.16533
696f6292-6a30-4a37-b1de-d82896bd6638	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-24 11:46:33.788511
69fc12d6-5384-46e6-a2fc-2287e390d394	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 11:46:33.794998
36d3b86f-724a-470f-afe0-d79b41aa0450	2	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	2191	2025-07-24 12:23:05.937315
b5a819a5-ae64-412f-ac5a-03bcb5e68510	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 12:23:08.008941
2ee17368-4c77-4e0d-b975-9a7320bd02f3	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 12:23:10.450294
89afc65c-2cee-474b-8173-dfb55fb253c8	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 12:29:39.504173
34da0363-7a7e-42ba-9371-d779b6530fda	2	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	22	2025-07-24 12:30:04.937989
cc37148c-8295-4ab3-ae39-f1e04110c65f	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-24 12:30:08.785017
45318186-aa8e-4eea-9140-51a0a0afe814	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 12:30:08.794787
ac7c48b2-d850-4d6b-bf96-32a13087c5f5	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-24 12:33:03.589784
f85a4aa1-2d28-4744-8216-102762ad4c0b	2	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	17	2025-07-24 12:33:23.251932
f1ec2d3f-61c1-4f80-a4cd-ea783854c340	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-24 21:17:25.056092
114c3cca-529c-4801-9d8b-bdde2ea0d869	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-24 21:17:25.355697
724a03bf-f693-45b7-8387-8458142eb486	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	9	2025-07-24 21:17:31.699042
9e0cb875-01ee-479f-b5a8-a401b37f0399	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-24 21:51:59.494797
10a0d510-4bfc-4748-88ff-317f54e80c37	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_book	1.00	0	2025-07-24 22:04:07.42918
7e20c4c6-166b-4317-837e-926e72b56f71	2	0ecc3b4d-1138-4b40-9703-d275471e9429	view_detail	1.00	0	2025-07-24 22:04:07.449902
930f80a4-6105-463d-8258-bce33eaea799	2	0ecc3b4d-1138-4b40-9703-d275471e9429	time_spent	1.00	33	2025-07-24 22:04:41.352351
d25ac7df-b896-4462-8eef-8a0067ee33f6	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-24 22:05:44.673216
b91d8e60-cd8c-45dc-abbf-10e57bb80c9e	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-24 22:05:45.013026
77dcfa1b-15c2-432f-8385-49ca4f665dc1	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 03:12:42.307524
6b58389b-5fe7-4510-85ae-535b4fdc2ecf	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	473	2025-07-25 03:20:35.406083
1536001f-9427-4370-bbe7-8b62adc93103	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:22:25.991404
7aabc01e-f229-446b-831e-c37bcf533b5f	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-25 03:22:25.992355
5e51367a-6032-4767-99f8-de3df305c56d	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:22:51.401029
db3378df-3c67-4eb6-b39f-4c441c53df98	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:23:07.683377
20c1fbc1-6cdd-4971-b5c3-8810b1f0f69f	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	38	2025-07-25 03:23:48.022248
72edc722-c809-4cdc-84c8-046538864128	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:27:16.030264
14f02769-ea7b-4267-a454-0885c99e1371	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-25 03:34:38.321229
7b97c73a-cd16-4dcb-9091-c9c33f5c9085	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 03:24:17.544614
4ce53ba9-9ac3-4f23-ba75-3c7db0be3d7d	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-25 03:24:17.786999
3c1d6355-1166-46ea-b70e-69daf07dbeba	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:24:21.820648
4181c0f6-24b9-4317-9b8d-5bceceb0ba45	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-25 03:24:21.826804
514fdaac-2ddf-4d54-8a8e-7d0dafec1913	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:26:35.536497
945db5a7-07dd-4bf6-99f3-0f0dc677964d	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 03:29:21.388824
e842f59b-73e8-4011-ac50-d9869eafabdd	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-25 03:29:21.398647
b5fdefb9-be17-463d-bc8b-2ed8476a2c20	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	12	2025-07-25 03:29:32.14415
f43d8192-1592-4bff-9078-bcb46a06c438	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-25 03:30:25.016949
97470b6a-c088-4e5f-b8c5-351fcf39a81d	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 03:30:25.049124
ae861775-0450-4b54-891a-9586cae93ac1	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:34:38.320917
65ec3efd-89ff-4d2b-8a9c-5f34d0c8ed9a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-25 03:34:46.308313
df458851-911b-430d-92f0-0b3a9cf7096a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-25 03:34:46.31586
8131fc2a-d31f-4fcd-9a67-619b9ad95a2f	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-25 03:46:09.62319
f183d1a1-af7e-415f-8bb4-cb116533fec0	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 03:46:09.952359
3fbdde92-01e5-4202-88f3-270a620bf5b4	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	6	2025-07-25 03:46:13.488643
19b3acc4-3dee-47d1-889b-c33434b47dbd	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-25 04:29:37.924153
30f00bfb-543b-4d06-84dc-9e1be34b77cf	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-25 04:29:37.95834
5167c004-94ad-4ae8-81c9-5c64cd81e662	2	affcf715-7b32-418e-a73e-c4030b6411e8	time_spent	1.00	7	2025-07-25 04:29:42.397417
d912666d-201f-41b5-8a40-2c7e9b1d921f	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-25 04:39:12.558599
b2838862-ed7f-493e-860c-44ac70e0e039	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-25 04:39:12.5591
985ba191-e1bf-41fd-b63c-9b9a8a2c8673	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	13	2025-07-25 04:39:22.68261
d507cf50-8721-4f49-9d5d-53edd9188eae	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_detail	1.00	0	2025-07-26 17:28:15.974739
9cec263c-e88c-41bc-8f1e-7bf0f52739f5	2	affcf715-7b32-418e-a73e-c4030b6411e8	view_book	1.00	0	2025-07-26 17:28:16.483553
86adf75d-8b9f-4f6d-b685-8039305cead8	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-26 17:33:06.238976
ca364d70-b1db-4ac0-91c9-f4b6ae765111	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-26 17:33:06.558197
c04a3e83-08ee-4a8e-a409-262c366800fb	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	18	2025-07-26 17:33:25.807133
59dbaf02-ee58-4ac3-8bad-04c98a3ec81b	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-26 17:34:00.404593
0fda1d56-35b5-4633-a271-6585672e9961	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-26 17:34:00.407148
24d8282e-6156-42c4-a102-83dd40180b76	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	40	2025-07-26 17:34:41.161207
6bf7b307-02c8-456d-b1a1-c257703fad05	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-26 17:36:01.738826
86837ae6-fb04-4a76-823d-742598a15a2b	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-26 17:36:01.74462
2a6b0830-50da-4296-9e07-f03d79bf900c	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	7	2025-07-26 17:36:12.130701
da82f43d-2aec-45e6-96eb-1b5ba1f56165	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-26 17:36:26.825984
c61cd3b5-1b8d-4edf-b8dd-aa43ec962b03	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 17:36:29.622814
3bdc0634-2559-421a-8410-1452fe49bba9	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-26 17:41:48.291098
9dc35456-f9ac-4899-85e3-bf8a627f900e	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-26 17:41:48.291617
444c5f4f-975b-44de-b790-577334621aef	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-26 17:49:29.535497
488fc063-95b2-4ee1-aa5f-6c15c32c42af	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-26 17:49:29.545081
0cdff43c-bfc4-4c8c-a469-4966c1b0d12f	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_book	1.00	0	2025-07-26 17:49:36.697068
a6b18a77-ee89-4534-ab25-ec4a6d26942d	2	e9157ed4-0953-4831-b6ae-19736f0dbace	view_detail	1.00	0	2025-07-26 17:49:36.997336
89fafa98-a23e-4028-92f3-8575a7242575	2	e9157ed4-0953-4831-b6ae-19736f0dbace	time_spent	1.00	12	2025-07-26 17:49:54.254771
478661a0-6ef1-4eb5-be1d-12d70ce64794	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_book	1.00	0	2025-07-26 17:58:31.98384
fbcacc8c-e093-4661-b8d8-49237b9e78dc	2	94971ccf-5494-4efc-9004-ea2ab5afb282	view_detail	1.00	0	2025-07-26 17:58:32.231419
fb2aee05-e013-4ac5-bbbe-1973836d834f	2	94971ccf-5494-4efc-9004-ea2ab5afb282	time_spent	1.00	8	2025-07-26 17:58:36.776326
0da15f8e-c8ff-46a6-b0c1-35e142451acd	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 18:00:40.611913
d6a03496-e5df-40af-b953-c5dc710554f1	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-26 18:00:40.886314
271a0f8d-bb9b-453c-9898-860b0ab51872	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-26 18:34:21.297773
eebbc5f6-32b5-4017-ada5-16ebcb76527f	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 18:34:21.301665
9713c85c-3d0b-408e-b67e-50731aca5f2c	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	7	2025-07-26 18:34:29.850774
e8ea25f8-f173-417d-890f-5c9be3957b0e	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 18:38:55.017173
14d4c667-96f2-4229-8be9-2f0be829a87a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-26 18:38:55.02346
eafba1f6-8384-4547-a15e-6af86fc5992e	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	129	2025-07-26 18:41:09.431293
51a791ff-f4b0-49f7-9e4b-d32a2c68273a	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 18:57:46.177899
65d3ef70-dce4-4915-bcb5-7c24a4a50d24	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_book	1.00	0	2025-07-26 18:57:46.947528
7514155f-63de-4139-9f29-4b5b329d6100	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	view_detail	1.00	0	2025-07-26 19:01:35.268684
638896f6-7b19-4faf-a71b-f4adbde62dce	2	de974e28-6172-4e7f-bbe5-44bd2a4dc2c7	time_spent	1.00	41	2025-07-26 19:02:17.710286
956e4af1-cf60-4a72-859d-f25f193adcfa	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-07-27 22:26:18.835492
876acc64-a403-4641-a018-6c76d95795d4	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_detail	1.00	0	2025-07-27 22:26:18.842006
de48dae1-4223-4f38-a5a5-38d3e966a145	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	time_spent	1.00	7	2025-07-27 22:26:27.193607
bc3f093b-2574-4779-b631-fc45e739e012	2	d4444560-c5b1-4c0d-b329-7fd098371db4	view_book	1.00	0	2025-07-27 22:26:29.32307
9771b6bb-557c-4bda-ae04-ace55c573de6	2	d4444560-c5b1-4c0d-b329-7fd098371db4	view_detail	1.00	0	2025-07-27 22:26:30.226884
e93098ac-57a4-467a-8d08-3e29f10a8990	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_book	1.00	0	2025-07-27 22:34:14.640612
2da230c8-0b89-4e6c-8ced-fff6bdfe625c	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 22:34:14.650597
1d69e333-1d25-471f-b876-081fe080a3cd	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 22:42:02.342952
a19f5bb2-082a-467f-a39c-3aaf2fd8a32f	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 23:25:57.842875
42635304-aa48-4ebd-924d-b3a8af026e5d	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	time_spent	1.00	385	2025-07-27 23:32:23.31913
2c6d1e57-40ad-402c-a2e1-f9137fbafe71	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 23:32:23.333457
954a0c70-af39-490f-afae-0e0fb1e96dbd	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 23:32:27.962084
57938f30-8682-45dd-bc41-93c0de80b9c9	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 23:32:30.432575
82371a09-d8b1-406d-b584-80f2d13fb8dc	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-07-27 23:32:35.905209
c7bac765-98dd-4e49-899b-246362e31151	2	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	time_spent	1.00	198	2025-07-27 23:35:57.272884
89f45f9a-8df1-41d5-8d34-915aae6cf70f	2	addf281e-3688-46a0-8c8c-483c5485ab45	view_detail	1.00	0	2025-07-29 02:14:44.358823
9e96258d-79b4-4db8-b305-9ceea01cbf3a	2	addf281e-3688-46a0-8c8c-483c5485ab45	view_book	1.00	0	2025-07-29 02:14:44.364314
754cb112-8031-461e-aad6-0c3cc1289d7d	2	addf281e-3688-46a0-8c8c-483c5485ab45	time_spent	1.00	35	2025-07-29 02:15:24.541836
3ddeeaab-fab4-43f0-a8db-6028a02d64fa	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-07-29 02:20:37.549881
977e1b9a-f8e7-4805-8bed-e4478f7b9ac3	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-07-29 02:20:37.573599
f543ff0f-0cb4-4ea4-ae53-61e1a3b816c3	2	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-07-29 02:20:46.889874
5e889189-afa5-4589-8612-08192aeec80b	2	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-07-29 02:21:01.889156
e11ba668-6de7-485a-8797-6dc6da27d387	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-07-29 02:21:37.752293
c94affc6-00ed-4e37-b0d8-52adbc6934ea	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-07-29 02:22:28.440043
e16cce6d-8b06-4cf0-a2db-232beccbebac	2	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	96	2025-07-29 02:24:07.02942
8146f198-432a-4e00-8a29-d622823757f9	2	c8154258-1dd4-4dc0-820c-e584a8732b23	view_detail	1.00	0	2025-07-29 02:25:12.330975
baa8a144-2481-4e44-b8b3-d087a9418dcb	2	c8154258-1dd4-4dc0-820c-e584a8732b23	view_book	1.00	0	2025-07-29 02:25:13.841136
0e84194a-f625-4140-b5e2-feebf903620c	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-07-29 17:19:10.615691
76f4d2d5-255e-4fcf-8458-221459443082	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-07-29 17:19:10.615147
be78d585-1a82-4864-ba96-057995e5512e	2	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-07-29 19:08:24.39596
f4fcf1d4-2bf0-4119-9b0e-e72276885e3d	2	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	6567	2025-07-29 19:08:37.165796
9355ce2a-e315-416d-aacf-f060c3a55201	2	c8154258-1dd4-4dc0-820c-e584a8732b23	view_book	1.00	0	2025-08-11 05:28:26.286689
296728dd-ba5d-4425-a281-e0efd7f1e37a	2	c8154258-1dd4-4dc0-820c-e584a8732b23	view_detail	1.00	0	2025-08-11 05:28:27.634452
bdcb9428-0d8f-4711-b3df-4c99428a50f0	2	c8154258-1dd4-4dc0-820c-e584a8732b23	time_spent	1.00	20	2025-08-11 05:28:51.071681
1e94947b-65d7-4fd2-bd2c-3fe31babedcf	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-08-11 05:29:00.711954
a316da7e-a3bc-45b0-8322-1b949bfa199f	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-08-11 05:29:01.770104
84befc6b-25e4-4c11-9389-4d37e19c9fa9	2	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-08-11 05:29:09.576723
b29d1a91-a3f3-4215-902c-d49b3e92762d	3	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-08-11 05:34:32.444612
b5e23426-ab0a-44f1-8b43-bf92848141f5	3	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_detail	1.00	0	2025-08-11 05:34:32.451733
f46b9032-680f-4577-8a96-3052c541297f	3	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	time_spent	1.00	30	2025-08-11 05:35:06.191431
c606131a-a63e-4331-ba2c-1315fa798080	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-10-28 15:11:21.179013
edc2bd16-1b18-45c5-8e70-173dac36591b	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_detail	1.00	0	2025-10-28 15:11:21.657932
a9451003-8dbf-4c9b-ba71-385cac37226a	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	audio_summary	1.00	0	2025-10-28 15:16:18.214771
68479cbb-7355-4ff0-8aa3-b811fbede822	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	time_spent	1.00	353	2025-10-28 15:17:15.270589
a4c0191a-d22d-4f6e-8f3e-c02a8b110763	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-10-28 15:20:07.979863
08aa265c-cb23-4e6c-80f2-2e838191715e	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-10-28 15:20:08.182658
39fcc1db-a8e0-4ad1-b0b5-d319d9a71d60	2	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	16	2025-10-28 15:20:27.133214
6bac6429-c1c7-4fb7-b612-9e022b418c8d	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-10-28 15:24:44.668106
9f673b40-f4d4-4c2d-b8d6-51b91d8ce938	2	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-10-28 15:27:44.603078
8c2d7875-cb1b-4423-a9ee-63d9e71ba98c	2	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	215	2025-10-28 15:28:21.778057
81b44d74-b644-4225-a7f2-79bc03264ac4	2	d4444560-c5b1-4c0d-b329-7fd098371db4	view_book	1.00	0	2025-11-03 00:05:08.342762
b39b134e-5cf4-474d-aeec-6f5edd2d9ac9	2	d4444560-c5b1-4c0d-b329-7fd098371db4	view_book	1.00	0	2025-11-03 00:05:13.526276
6d1208c9-1ba9-471b-bf85-8894a61a4423	2	d4444560-c5b1-4c0d-b329-7fd098371db4	view_book	1.00	0	2025-11-03 00:05:20.173402
519c725a-95a9-4c55-9f4c-88bb2d37fa64	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-03 11:16:42.235089
49b14eed-cc70-412d-b500-c9aada517f8a	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-03 14:53:18.990037
87d33823-1632-4e21-845a-9e06e61e4fcd	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-03 14:53:18.989016
922289a7-4220-43ad-8341-caa1813f8247	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	audio_summary	1.00	0	2025-11-03 14:56:14.568677
cf32fb14-15b5-4a6b-8a14-7bacdbc06484	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	255	2025-11-03 14:57:34.172198
0565286d-ce88-4bce-9586-7140a0434ab9	6	5bca323c-b166-4995-9620-64a7e259cb02	view_book	1.00	0	2025-11-03 14:58:35.692602
5746a6b7-7006-4cfc-a006-2670aec1c717	6	5bca323c-b166-4995-9620-64a7e259cb02	view_detail	1.00	0	2025-11-03 14:58:36.83843
aec81b46-1715-4b67-a879-6189db495406	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-03 15:01:25.437968
397e2e49-28cc-4304-8912-2ddad0208696	6	5bca323c-b166-4995-9620-64a7e259cb02	time_spent	1.00	168	2025-11-03 15:01:25.442711
56349fb5-fbda-48aa-a77e-1ebfa50ee770	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-03 15:01:25.766173
4b8de8e0-7ffd-4117-82b0-7e8a1b0d6f80	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	61	2025-11-03 15:02:29.621302
80d6efb0-bbbe-4909-957a-448191e2ad73	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-03 15:02:41.139121
75792b5d-1a5c-458d-8aac-0056d2d9aab2	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-03 15:02:44.090951
ea0ec519-03d8-4c2d-a0a0-8c884fd3f7df	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	9	2025-11-03 15:02:51.009878
ac4e701e-5938-41be-989b-1e1e2b8f7ea9	6	d4444560-c5b1-4c0d-b329-7fd098371db4	view_book	1.00	0	2025-11-03 15:03:36.235151
8b3060f7-4200-4a4d-a4a0-1b6935d951ab	6	d4444560-c5b1-4c0d-b329-7fd098371db4	view_detail	1.00	0	2025-11-03 15:03:36.236373
63419674-968a-439d-9e6e-8741219abb13	6	d4444560-c5b1-4c0d-b329-7fd098371db4	time_spent	1.00	9	2025-11-03 15:03:46.300624
318da36a-05dc-43f5-89af-3ca94f838384	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-03 15:11:16.506338
112952b3-6a85-47e4-8903-52056c46b3dd	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-03 15:11:16.520364
597cbf1f-47e2-4fa1-9637-b9113639eb11	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	98	2025-11-03 15:12:58.793484
46701752-8a29-4b16-8bb4-f232e1055236	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-03 15:12:59.10961
b3bb0c86-6573-47dc-b612-31adbe5ac397	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-03 15:12:59.135323
3ed3dd81-d55e-4122-99d5-86b5ff214882	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	17	2025-11-03 15:13:16.906167
e04de653-878f-40c8-98bd-dce37bbe27dd	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-03 16:37:54.215196
e1ae8074-ab3c-49f1-9e9f-415c2660f63e	2	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-03 16:37:54.241241
12a86eef-aab7-416f-82e9-531271fa188a	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-11 09:45:14.750023
bd44af77-1659-4a97-8a14-8aa6f903f27e	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-11 09:45:17.143729
993151a4-f989-4884-b1ce-1e6ab875882a	8	ad7e24d8-283e-496c-8439-cf67f8389754	audio_summary	1.00	0	2025-11-11 09:46:08.485547
240ea5c2-00cc-4438-a2c1-ca9c4a68bb22	8	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	76	2025-11-11 09:46:30.491265
c5ba5730-4da5-4d63-9f16-2070391ae20b	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-11 09:46:36.137172
6ee68aae-794c-4bf9-bc08-bcc386bb4de4	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-11 09:46:36.728148
f779a79c-b6ca-4ee6-a42a-e3e3957c4fa8	8	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	21	2025-11-11 09:47:08.369053
c0a3b599-c053-4ced-8bb1-a20f490b3376	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-11-11 09:47:31.490039
63c92789-c08b-4597-ae66-9407538d3de0	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_detail	1.00	0	2025-11-11 09:47:33.298246
f96d5ffa-9d76-4ae6-bd16-4b13869c5605	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	time_spent	1.00	11	2025-11-11 09:47:42.529202
346f8655-e041-4014-976a-d2537b68d799	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_detail	1.00	0	2025-11-11 09:47:46.930775
0af44c74-c9d0-4e82-b0fb-f9e87b94d221	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-11-11 09:47:49.409369
93daab2d-4b9c-41e0-9063-7749bf5a349f	8	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	time_spent	1.00	46	2025-11-11 09:48:30.57679
df83e5f4-a362-44f2-a70c-48cfb4312cb1	2	1d65ac4c-4c13-4c99-8178-3fcc30c893b8	view_book	1.00	0	2025-11-16 14:39:58.710206
5ca4b4e7-b177-4da0-a605-f52234d73903	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-16 14:40:03.175259
06412330-05b9-42fd-8b09-0ef08b49cb5b	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-16 15:28:30.47005
a4fc2d94-d263-45d9-80ec-156774bfcbfc	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-16 15:28:32.009269
930eeaeb-be26-468d-a506-d9894d9b0ab8	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	19	2025-11-16 15:28:50.204018
de05e388-5b86-439e-b19a-66e02881a685	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-16 15:30:05.239141
054f12e1-30aa-44cf-90ea-7099a94861ea	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-16 15:30:05.285777
04f30c2d-6570-43e4-b61f-238ce3d5ae2b	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	8	2025-11-16 15:30:14.07593
22d93f49-f37a-423c-a984-224a3b120d05	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-16 15:32:44.586898
42aec352-a05b-4f0b-a887-eb56a46a8ca5	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-16 15:32:44.597151
a7c259e8-b05a-48d4-911f-8ec48d6b4f24	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	83	2025-11-16 15:34:10.300322
04825bbf-64e0-40d0-80d5-c9ec0164daf4	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-16 18:46:28.408451
1ca46c7f-7991-4f8c-9784-feebbed95ea7	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-16 18:46:28.486049
2f302349-f78b-481c-82d7-a4d7bea5c41f	8	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	10	2025-11-16 18:46:38.821957
7398954a-f32c-4b26-a0ea-3fdc63c24b1d	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-16 18:56:29.773711
9b77e86b-14c0-41d1-be39-32ccd4c9f9ea	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-16 18:56:29.775625
c27a74f4-40ba-40a5-a336-0da1a1be86ec	8	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	13	2025-11-16 18:56:40.428224
d2aed8c2-d8f4-4f76-8069-c4ab2bfb53b7	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-16 19:41:09.383969
baeae7c3-b0ce-4ee3-b2dd-edada0785135	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-16 19:41:09.419636
535cabc4-4f8d-47c9-8afa-18131247bdc1	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_detail	1.00	0	2025-11-16 19:41:46.496102
95f600a3-62fc-4084-897c-86833f255c68	8	ad7e24d8-283e-496c-8439-cf67f8389754	view_book	1.00	0	2025-11-16 19:41:46.506413
2f6b081c-43f2-44e8-9223-914e52cd6e3a	8	ad7e24d8-283e-496c-8439-cf67f8389754	time_spent	1.00	42	2025-11-16 19:42:33.608404
3906e10e-a7d9-4e32-8806-d784df8161e0	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	82	2025-11-16 19:42:33.686775
05874b75-d056-4a5f-936f-cb18697aa13a	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:27:51.467241
a7a7d695-dae3-4635-96d3-93bf0006a3a5	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	36	2025-11-17 00:28:34.877655
eaf98bf5-93aa-4441-b78a-85cb7e9feaa4	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-17 00:51:27.541447
5ceac1ca-a97a-433e-98e6-d738a8367e63	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:51:27.994642
a029635e-07f8-4117-9215-96fa0c9c0eb0	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	29	2025-11-17 00:51:58.138397
0c4270c2-a3cd-4ac0-8884-0f8e05a351fc	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:52:07.258905
60cc8bf3-aa3d-4ac9-bbcc-06bf437297b1	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	15	2025-11-17 00:52:22.978249
445fc87f-8146-4a28-8b77-fd0644f17238	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:52:30.238824
02a82c2e-475c-43d5-8ea3-3a621f6ba929	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	12	2025-11-17 00:52:43.059051
c616bc55-e051-4fe8-9618-a914debe4f55	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:53:35.798266
05a3fdc1-c249-4570-9c5e-c30185bbaf46	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	8	2025-11-17 00:53:41.204933
f9960755-a72e-4d0e-8631-4f4eeae56922	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:53:44.109149
631fb18f-b5aa-4b0a-837e-d1f9b8e5a187	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 00:54:59.025441
fdbe3397-989f-4004-8213-31b2199f0eab	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	157	2025-11-17 00:57:39.326175
9d7125ef-d683-409c-8977-e83c81f9e1e6	6	addf281e-3688-46a0-8c8c-483c5485ab45	view_detail	1.00	0	2025-11-17 01:12:54.269036
0bf9611d-d7e6-4649-b328-684be961af86	6	addf281e-3688-46a0-8c8c-483c5485ab45	view_book	1.00	0	2025-11-17 01:12:54.2666
81ed3751-6578-4914-bd5a-0a05ef5ee083	6	addf281e-3688-46a0-8c8c-483c5485ab45	time_spent	1.00	270	2025-11-17 01:17:28.241144
b268b56e-d6ac-42fe-a746-5bd9faa6d52e	6	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_detail	1.00	0	2025-11-17 01:18:06.702508
e2cc824b-2ce9-46ac-9aba-5bc1994b66ba	6	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	view_book	1.00	0	2025-11-17 01:18:07.135968
5d69674b-3b27-4bc6-8b6b-62c8a3e54550	6	e0ae5022-e7ba-4946-9a9b-04c4b38f2378	time_spent	1.00	35	2025-11-17 01:18:40.971262
01654ef2-d793-491e-ad3e-6764cdee078b	6	c8154258-1dd4-4dc0-820c-e584a8732b23	view_detail	1.00	0	2025-11-17 01:19:08.374054
df4f1ffc-fbd0-4e20-8f0e-428ccf2a1f15	6	c8154258-1dd4-4dc0-820c-e584a8732b23	view_book	1.00	0	2025-11-17 01:19:08.692225
37cb133d-5e91-47d4-9b22-9e1011c60210	6	c8154258-1dd4-4dc0-820c-e584a8732b23	time_spent	1.00	75	2025-11-17 01:20:23.235418
5125a6b3-209d-41a7-a70c-f5dbc0151119	2	5bca323c-b166-4995-9620-64a7e259cb02	view_book	1.00	0	2025-11-17 14:08:54.455784
6a67d10b-2bfe-4e30-abb9-7d0533e14012	2	5bca323c-b166-4995-9620-64a7e259cb02	view_detail	1.00	0	2025-11-17 14:08:56.57909
599f433f-a6a4-4f45-90a0-a8dd4e4e6c77	2	5bca323c-b166-4995-9620-64a7e259cb02	time_spent	1.00	33	2025-11-17 14:09:32.02748
800da864-df3c-4bfd-b2d1-0901c2c93bab	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_book	1.00	0	2025-11-17 14:09:33.468512
38aa3e45-5d03-4a65-93e3-d2f4199a3c7a	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 14:09:33.903799
60f593be-721a-4b5f-9a4a-5b1e75731152	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	audio_summary	1.00	0	2025-11-17 14:10:59.597273
e60625e8-f826-4227-bd8a-af42c92ec1cc	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	133	2025-11-17 14:11:44.780149
509d5128-8634-481d-a84b-814f36928dbf	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	view_detail	1.00	0	2025-11-17 14:12:27.69331
dab79ea2-1de5-40c7-a003-48df94614e00	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	time_spent	1.00	9	2025-11-17 14:12:39.701558
\.


--
-- TOC entry 3537 (class 0 OID 16614)
-- Dependencies: 235
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, email, password, "firstName", "lastName", "profileImageUrl", "userType", "createdAt", "updatedAt", username, "isAuthor", bio, profile_image_url, user_type) FROM stdin;
1	test@example.com	8a7814b0f3a777932a5dcc981bc2e020f7bbe144d045630ad9542718901b5f6f44efe3a50060a6a9ec63facfd2a8aba1f2fcd8cfdc891d494291010480e248c3.3c5085596600efb6f30b3f0f4f92b78b	Test	User	\N	reader	2025-07-09 06:34:31.25791	2025-07-09 06:34:31.25791	user1	f	\N	\N	reader
4	reader2@example.com	e78350ef24cb05b930341dc43cdf408901704da6bab111f64f572e4282ab635e60157fc77ea10945e8f665c21d8827f0fc41c930123230ac52fd1df0379f4efd.5e6c58a5f1606fb5f43841a6ded680d4	Book	Reader	\N	reader	2025-07-21 04:03:52.498768	2025-07-21 04:03:52.498768	reader2	f	\N	\N	reader
3	writer@example.com	18bf4025074ca49c8cbbc4cd5b04fd6e577a7c6f1f0ffac34bc5df751447a70c96491bb390da6557382d7e88776b6b18c2ebec79b1d9a9e7726539721011dd06.e7c1271b43fbad05b01c1cf69c5c904e	Author	test	\N	reader	2025-07-14 22:52:50.231922	2025-07-14 22:52:50.231922	writer	t	\N	\N	reader
6	thraa21jaffar@gmail.com	57057cd0867639786de2f12c9a575ec696767bb58bb299168f00c19a2874e62c3f77bd4b49c6682a6b0eae63ce43d4e83d7135b15847a22729702a230f1e9ae7.d7222e374cd70243c040e15cff4e2def	Thraa	Albahrani	\N	reader	2025-11-03 14:00:34.744014	2025-11-03 14:00:34.744014	Thraa J. Albahrani	t	\N	\N	reader
7	moooka.me3@gmail.com	f54f0d41cd8e1fe4d792879d4554c3a43d9319b78ad76e5de77eff742adce214dcdb8f349027fe390268a564032cada5bd7ea55420783b2d03ad82948b0ad8f7.c4b2eb44a9871d404cb41404a98cf124	malak	dayen	\N	reader	2025-11-09 05:16:41.766516	2025-11-09 05:16:41.766516	malakdayen	f	\N	\N	reader
2	reader@example.com	38329a29951b5ad653a570a0129092c52fdbd91e8c7744864d6bee9e6b5cc1ae1efd99dc018c370de81689cc36d005457e47cf156eed11b468920f38286a0767.d7f0b927fde086e0a541c110cf51aafb	wadha	User	\N	reader	2025-07-09 06:36:50.041108	2025-11-16 15:25:54.685	user2	f	aa	\N	reader
8	lulualshaikh99@gmail.com	212682f60aaa98f06821e681d7fbb6387adb1665a8d95799c4d22d7916e9a760fb78469128a5f8648096e68e97c9988090f071dd0e4e65a84441cf949e30cbf6.7aa38fe52cdb98ecc21e67679d0573ed	Luluwah	Abdulrahman	\N	reader	2025-11-11 09:41:06.570313	2025-11-16 18:40:27.441	Lulu	f	أحب الاطلاع وقراءة الكتب		reader
9	author@example.com	6f5b415b317b8a27576a542292ca624d024da601c201cc1bf18128cf5d07b0085c9e7b9f6b87396794b7b30ac1541a4775918e58cae560057301f5f4a0cec1ff.e8b9359bea80a327ec278bd50b1f95a4	author	user	\N	reader	2025-11-17 02:02:56.917526	2025-11-17 02:02:56.917526	test2	t	\N	\N	reader
\.


--
-- TOC entry 3539 (class 0 OID 16625)
-- Dependencies: 237
-- Data for Name: wishlist; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.wishlist (id, user_id, book_id, created_at) FROM stdin;
f7f815e7-4f2b-4afa-a034-65e8d335cce6	6	29b25ea4-7e63-4c04-8eff-9929e65a6c52	2025-11-03 15:02:44.993271
769b5cbc-8167-479b-8f39-d35493153213	6	d4444560-c5b1-4c0d-b329-7fd098371db4	2025-11-03 15:03:41.773148
f83fafce-4cd2-48bf-8494-b6187a84f0e3	2	29b25ea4-7e63-4c04-8eff-9929e65a6c52	2025-11-16 15:28:35.315817
e80e149e-e681-488f-b699-0ebb42df8c92	8	ad7e24d8-283e-496c-8439-cf67f8389754	2025-11-16 18:56:34.508625
\.


--
-- TOC entry 3547 (class 0 OID 0)
-- Dependencies: 219
-- Name: __drizzle_migrations_id_seq; Type: SEQUENCE SET; Schema: drizzle; Owner: neondb_owner
--

SELECT pg_catalog.setval('drizzle.__drizzle_migrations_id_seq', 1, false);


--
-- TOC entry 3548 (class 0 OID 0)
-- Dependencies: 236
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.users_id_seq', 9, true);


--
-- TOC entry 3321 (class 2606 OID 16635)
-- Name: __drizzle_migrations __drizzle_migrations_pkey; Type: CONSTRAINT; Schema: drizzle; Owner: neondb_owner
--

ALTER TABLE ONLY drizzle.__drizzle_migrations
    ADD CONSTRAINT __drizzle_migrations_pkey PRIMARY KEY (id);


--
-- TOC entry 3323 (class 2606 OID 16637)
-- Name: book_similarity book_similarity_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.book_similarity
    ADD CONSTRAINT book_similarity_pkey PRIMARY KEY (id);


--
-- TOC entry 3325 (class 2606 OID 16639)
-- Name: books books_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_pkey PRIMARY KEY (id);


--
-- TOC entry 3327 (class 2606 OID 16641)
-- Name: cart_items cart_items_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.cart_items
    ADD CONSTRAINT cart_items_pkey PRIMARY KEY (id);


--
-- TOC entry 3329 (class 2606 OID 16643)
-- Name: categories categories_name_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_name_unique UNIQUE (name);


--
-- TOC entry 3331 (class 2606 OID 16645)
-- Name: categories categories_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);


--
-- TOC entry 3333 (class 2606 OID 16647)
-- Name: comments comments_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.comments
    ADD CONSTRAINT comments_pkey PRIMARY KEY (id);


--
-- TOC entry 3335 (class 2606 OID 16649)
-- Name: discussions discussions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.discussions
    ADD CONSTRAINT discussions_pkey PRIMARY KEY (id);


--
-- TOC entry 3337 (class 2606 OID 16651)
-- Name: downloads downloads_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.downloads
    ADD CONSTRAINT downloads_pkey PRIMARY KEY (id);


--
-- TOC entry 3339 (class 2606 OID 16653)
-- Name: follows follows_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.follows
    ADD CONSTRAINT follows_pkey PRIMARY KEY (id);


--
-- TOC entry 3341 (class 2606 OID 16655)
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- TOC entry 3343 (class 2606 OID 16657)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 3345 (class 2606 OID 16659)
-- Name: recommendations recommendations_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_pkey PRIMARY KEY (id);


--
-- TOC entry 3347 (class 2606 OID 16661)
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- TOC entry 3350 (class 2606 OID 16663)
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (sid);


--
-- TOC entry 3352 (class 2606 OID 16665)
-- Name: user_preferences user_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_preferences
    ADD CONSTRAINT user_preferences_pkey PRIMARY KEY (id);


--
-- TOC entry 3354 (class 2606 OID 16667)
-- Name: user_preferences user_preferences_user_id_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_preferences
    ADD CONSTRAINT user_preferences_user_id_key UNIQUE (user_id);


--
-- TOC entry 3356 (class 2606 OID 16669)
-- Name: user_reading_behavior user_reading_behavior_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_reading_behavior
    ADD CONSTRAINT user_reading_behavior_pkey PRIMARY KEY (id);


--
-- TOC entry 3358 (class 2606 OID 16671)
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- TOC entry 3360 (class 2606 OID 16673)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 3362 (class 2606 OID 16675)
-- Name: users users_username_key; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- TOC entry 3364 (class 2606 OID 16677)
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- TOC entry 3366 (class 2606 OID 16679)
-- Name: wishlist wishlist_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.wishlist
    ADD CONSTRAINT wishlist_pkey PRIMARY KEY (id);


--
-- TOC entry 3348 (class 1259 OID 16680)
-- Name: idx_session_expire; Type: INDEX; Schema: public; Owner: neondb_owner
--

CREATE INDEX idx_session_expire ON public.sessions USING btree (expire);


--
-- TOC entry 3367 (class 2606 OID 16681)
-- Name: book_similarity book_similarity_book_id1_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.book_similarity
    ADD CONSTRAINT book_similarity_book_id1_fkey FOREIGN KEY (book_id1) REFERENCES public.books(id);


--
-- TOC entry 3368 (class 2606 OID 16686)
-- Name: book_similarity book_similarity_book_id2_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.book_similarity
    ADD CONSTRAINT book_similarity_book_id2_fkey FOREIGN KEY (book_id2) REFERENCES public.books(id);


--
-- TOC entry 3369 (class 2606 OID 16691)
-- Name: books books_author_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.books
    ADD CONSTRAINT books_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(id);


--
-- TOC entry 3370 (class 2606 OID 16696)
-- Name: recommendations recommendations_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id);


--
-- TOC entry 3371 (class 2606 OID 16701)
-- Name: recommendations recommendations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.recommendations
    ADD CONSTRAINT recommendations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 3372 (class 2606 OID 16706)
-- Name: user_preferences user_preferences_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_preferences
    ADD CONSTRAINT user_preferences_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 3373 (class 2606 OID 16711)
-- Name: user_reading_behavior user_reading_behavior_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_reading_behavior
    ADD CONSTRAINT user_reading_behavior_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.books(id);


--
-- TOC entry 3374 (class 2606 OID 16716)
-- Name: user_reading_behavior user_reading_behavior_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.user_reading_behavior
    ADD CONSTRAINT user_reading_behavior_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 2115 (class 826 OID 16392)
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- TOC entry 2114 (class 826 OID 16391)
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


-- Completed on 2025-11-29 02:50:46

--
-- PostgreSQL database dump complete
--

