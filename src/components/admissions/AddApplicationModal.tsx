import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { BuildingId, GradeLevel } from '../../types';
import { useApp } from '../../context/AppContext';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const GRADES: GradeLevel[] = [
  'Kindergarten',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
];

const BUILDINGS: BuildingId[] = ['BCA Building A', 'BCA Building B', 'BCA Building C'];

const applicationSchema = z.object({
  studentFirstName: z.string().trim().min(2, 'Student first name is required (min 2 characters).'),
  studentLastName: z.string().trim().min(2, 'Student last name is required (min 2 characters).'),
  dateOfBirth: z.string().min(1, 'Date of birth is required.'),
  gradeApplying: z.enum([
    'Kindergarten',
    'Grade 1',
    'Grade 2',
    'Grade 3',
    'Grade 4',
    'Grade 5',
    'Grade 6',
  ]),
  parentName: z.string().trim().min(2, 'Parent/guardian full name is required.'),
  parentEmail: z.string().trim().email('Please enter a valid parent email address.'),
  phoneNumber: z.string().trim().min(7, 'Please enter a valid phone number.'),
  building: z.enum(['BCA Building A', 'BCA Building B', 'BCA Building C']),
  notes: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

interface AddApplicationModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (appId: string) => void;
}

export const AddApplicationModal: React.FC<AddApplicationModalProps> = ({
  open,
  onClose,
  onCreated,
}) => {
  const { addApplication, selectedBuilding } = useApp();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      studentFirstName: '',
      studentLastName: '',
      dateOfBirth: '2021-05-10',
      gradeApplying: 'Kindergarten',
      parentName: '',
      parentEmail: '',
      phoneNumber: '',
      building: selectedBuilding === 'All' ? 'BCA Building A' : selectedBuilding,
      notes: '',
    },
  });

  const onSubmit = (values: ApplicationFormValues) => {
    const created = addApplication({
      ...values,
      notes: values.notes ?? '',
    });
    reset();
    onClose();
    onCreated?.(created.id);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add New Student Application"
      subtitle="Fictional demo intake for Academic Year 2027–2028. Generates an application ID and document checklist."
      maxWidth="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Student First Name <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Oliver"
              {...register('studentFirstName')}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
            {errors.studentFirstName && (
              <p className="mt-1 text-xs text-rose-600">{errors.studentFirstName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Student Last Name <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g., Bennett"
              {...register('studentLastName')}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
            {errors.studentLastName && (
              <p className="mt-1 text-xs text-rose-600">{errors.studentLastName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Date of Birth <span className="text-rose-600">*</span>
            </label>
            <input
              type="date"
              {...register('dateOfBirth')}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            />
            {errors.dateOfBirth && (
              <p className="mt-1 text-xs text-rose-600">{errors.dateOfBirth.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Grade Applying For <span className="text-rose-600">*</span>
            </label>
            <select
              {...register('gradeApplying')}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Parent / Guardian &amp; Campus Preference
          </h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Parent / Guardian Name <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g., Sarah Bennett"
                {...register('parentName')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
              {errors.parentName && (
                <p className="mt-1 text-xs text-rose-600">{errors.parentName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Parent Email <span className="text-rose-600">*</span>
              </label>
              <input
                type="email"
                placeholder="parent@example.com"
                {...register('parentEmail')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
              {errors.parentEmail && (
                <p className="mt-1 text-xs text-rose-600">{errors.parentEmail.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Phone Number <span className="text-rose-600">*</span>
              </label>
              <input
                type="tel"
                placeholder="(555) 234-5678"
                {...register('phoneNumber')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              />
              {errors.phoneNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.phoneNumber.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700">
                Preferred Building <span className="text-rose-600">*</span>
              </label>
              <select
                {...register('building')}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
              >
                {BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Additional Notes</label>
          <textarea
            rows={3}
            placeholder="Campus tour observations, sibling links, or special considerations..."
            {...register('notes')}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            Submit Application
          </Button>
        </div>
      </form>
    </Modal>
  );
};
