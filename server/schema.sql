CREATE TABLE IF NOT EXISTS customers (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (name ~ '^[A-Za-z ]+$' AND length(replace(name, ' ', '')) >= 3),
  pan text NOT NULL UNIQUE CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'),
  dob date NOT NULL CHECK (dob <= (CURRENT_DATE - INTERVAL '18 years')::date),
  mobile text NOT NULL CHECK (mobile ~ '^[6-9][0-9]{9}$'),
  email text NOT NULL CHECK (email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
  address text NOT NULL CHECK (address ~ '[^[:space:]]'),
  status text NOT NULL CHECK (status IN ('Active', 'Inactive'))
);
