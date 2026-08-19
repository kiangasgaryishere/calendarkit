-- Migrate existing 'in-progress' tasks to 'todo'
UPDATE tasks SET status = 'todo' WHERE status = 'in-progress';

-- Add constraint to only allow 'todo' and 'done' statuses
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_status_check 
  CHECK (status IN ('todo', 'done'));