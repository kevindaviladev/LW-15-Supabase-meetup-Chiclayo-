# Notes CRUD Setup

## SQL Schema for Supabase

Run this SQL in your Supabase SQL Editor to create the notes table:

```sql
-- Create notes table
CREATE TABLE notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_notes_updated_at BEFORE UPDATE
    ON notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add RLS (Row Level Security) policies
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- Allow all operations for authenticated users
CREATE POLICY "Allow all operations for authenticated users" ON notes
    FOR ALL USING (auth.role() = 'authenticated');

-- Or for development (public access):
CREATE POLICY "Allow all operations for everyone" ON notes FOR ALL USING (true);
```

## Environment Variables

Make sure you have these environment variables in your `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

## Features

- ✅ Create, Read, Update, Delete notes
- ✅ Search functionality
- ✅ Real sticky-note design with rotation
- ✅ Mark notes as completed
- ✅ Modal for add/edit operations
- ✅ Dark mode support
- ✅ Responsive design

## Access

Navigate to `/todos` to access the notes application.
