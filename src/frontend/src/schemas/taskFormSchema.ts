import * as yup from 'yup';

export function buildTaskFormSchema() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const maxAllowed = new Date(today);
  maxAllowed.setDate(maxAllowed.getDate() + 60);

  return yup.object({
    title: yup.string().required('Title is required'),
    dueBy: yup
      .date()
      .required('Due date is required')
      // TODO: Need requirements on what is a valid due date; for now assume >=0 and <60 days
      .min(today, 'Due date cannot be in the past')
      .max(maxAllowed, 'Due date must be within 60 days from today'),
  });
}
