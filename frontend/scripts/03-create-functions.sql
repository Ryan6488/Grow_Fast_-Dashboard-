-- Function to update user profile
CREATE OR REPLACE FUNCTION update_user_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update course updated_at
CREATE OR REPLACE FUNCTION update_course_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate course progress
CREATE OR REPLACE FUNCTION calculate_course_progress(enrollment_uuid UUID)
RETURNS DECIMAL AS $$
DECLARE
  total_lessons INTEGER;
  completed_lessons INTEGER;
  progress_percentage DECIMAL;
BEGIN
  -- Get total lessons for the course
  SELECT COUNT(cl.id) INTO total_lessons
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  JOIN course_sections cs ON c.id = cs.course_id
  JOIN course_lessons cl ON cs.id = cl.section_id
  WHERE e.id = enrollment_uuid;
  
  -- Get completed lessons
  SELECT COUNT(lp.id) INTO completed_lessons
  FROM lesson_progress lp
  WHERE lp.enrollment_id = enrollment_uuid AND lp.completed = true;
  
  -- Calculate progress
  IF total_lessons > 0 THEN
    progress_percentage = (completed_lessons::DECIMAL / total_lessons::DECIMAL) * 100;
  ELSE
    progress_percentage = 0;
  END IF;
  
  -- Update enrollment progress
  UPDATE enrollments 
  SET progress = progress_percentage,
      completed_at = CASE WHEN progress_percentage = 100 THEN NOW() ELSE NULL END
  WHERE id = enrollment_uuid;
  
  RETURN progress_percentage;
END;
$$ LANGUAGE plpgsql;
