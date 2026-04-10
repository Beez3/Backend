-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Patients Table
create table public.patients (
    id uuid primary key default uuid_generate_v4(),
    "patientId" text not null unique,
    name text not null,
    age text not null,
    gender text not null,
    phone text not null,
    email text,
    address text,
    "bloodGroup" text,
    allergies text,
    "emergencyContact" text,
    "registeredAt" timestamp with time zone default timezone('utc'::text, now()) not null,
    "updatedAt" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Doctors Table
create table public.doctors (
    id uuid primary key default uuid_generate_v4(),
    "doctorId" text not null unique,
    name text not null,
    specialization text not null,
    phone text not null,
    email text,
    qualification text,
    experience integer,
    "consultationFee" bigint,
    schedule jsonb,
    available boolean default true,
    "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Appointments Table
create table public.appointments (
    id uuid primary key default uuid_generate_v4(),
    "appointmentId" text not null unique,
    "patientId" uuid references public.patients(id) on delete cascade,
    "doctorId" uuid references public.doctors(id) on delete cascade,
    date date not null,
    time text not null,
    reason text,
    type text,
    status text default 'Scheduled',
    "tokenNumber" integer,
    notes text,
    "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null,
    "updatedAt" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Billing Table
create table public.bills (
    id uuid primary key default uuid_generate_v4(),
    "billNumber" text not null unique,
    "patientId" uuid references public.patients(id) on delete cascade,
    "appointmentId" uuid references public.appointments(id) on delete set null,
    services jsonb not null,
    subtotal bigint not null,
    discount bigint default 0,
    "discountAmount" bigint default 0,
    total bigint not null,
    "paymentMethod" text,
    status text default 'Pending',
    date date not null,
    "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Queue Table
create table public.queue (
    id uuid primary key default uuid_generate_v4(),
    "appointmentId" uuid references public.appointments(id) on delete cascade,
    "patientId" uuid references public.patients(id) on delete cascade,
    "doctorId" uuid references public.doctors(id) on delete cascade,
    "tokenNumber" integer not null,
    status text default 'Waiting',
    date date not null,
    "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null,
    "updatedAt" timestamp with time zone default timezone('utc'::text, now()) not null
);
