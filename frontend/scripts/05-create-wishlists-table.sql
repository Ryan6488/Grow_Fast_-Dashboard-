-- Create wishlists table for students to save courses
CREATE TABLE IF NOT EXISTS public.wishlists (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    student_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, course_id)
);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_wishlists_student_id ON public.wishlists(student_id);
CREATE INDEX IF NOT EXISTS idx_wishlists_course_id ON public.wishlists(course_id);

-- Enable RLS
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own wishlist items" ON public.wishlists
    FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Users can insert their own wishlist items" ON public.wishlists
    FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Users can delete their own wishlist items" ON public.wishlists
    FOR DELETE USING (auth.uid() = student_id);
