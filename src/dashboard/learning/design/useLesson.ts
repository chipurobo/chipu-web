/** The learner's lesson for Home and the course pages: what it is, how far they are, and opening it. */
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAssignments, fetchSubmissions, startBlocklyLesson } from '../../../lib/learningQueries';
import { buildPath, nextUp } from '../../../lib/learnerPath';
import { learnerTitle } from '../../../lib/learnerCopy';
import { useLearnerCourse } from '../useLearnerCourse';
import { useLearnerMemory } from '../learnerSettings';

export function useLesson() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { places, setPlace } = useLearnerMemory();
  const { lessons, projects } = useLearnerCourse();
  const assignments = useQuery({ queryKey: ['learning-assignments'], queryFn: () => fetchAssignments() });
  const submissions = useQuery({ queryKey: ['learning-submissions'], queryFn: () => fetchSubmissions() });
  const path = buildPath({ lessons: lessons.data, projects: projects.data, assignments: assignments.data, submissions: submissions.data });
  // Work a teacher set comes first; then the next open lesson, or the last one when everything is done.
  const { teacher, item } = nextUp(path, assignments.data, submissions.data);
  const now = item ?? path[path.length - 1];
  const assignmentId = teacher?.id ?? now?.assignmentId ?? null;
  const lesson = now?.lesson;
  const design = lesson?.learning_plan?.lessonDesign;
  const complete = !!assignmentId && !!submissions.data?.some((submission) => submission.assignment_id === assignmentId);
  const far = lesson ? places[lesson.id]?.far ?? 0 : 0;
  const activities = design?.activities ?? [];
  const lastScreen = (id: string) => design!.screens.reduce((last, screen, n) => (screen.activity === id ? n : last), -1);
  const done = complete ? activities.length : activities.filter((activity) => lastScreen(activity.id) < far).length;
  const state: 'new' | 'going' | 'complete' = complete ? 'complete' : far > 0 ? 'going' : 'new';
  const title = learnerTitle(lesson?.title ?? teacher?.title ?? '');
  const cut = title.indexOf('? ');

  const open = useMutation({
    mutationFn: async (again: boolean) => {
      const id = assignmentId ?? await startBlocklyLesson(lesson!.id);
      if (again && lesson) setPlace(lesson.id, 0);
      return id;
    },
    onSuccess: async (id) => { if (!assignmentId) await qc.invalidateQueries({ queryKey: ['learning-assignments'] }); navigate(`/dashboard/assignments/${id}`); },
  });
  return {
    loading: lessons.isLoading || (lessons.isPending && !lessons.error) || assignments.isPending || submissions.isPending,
    error: lessons.error ?? assignments.error ?? submissions.error ?? open.error,
    found: !!(lesson || teacher), lesson, design, activities, done, state,
    number: now?.number ?? 1, total: path.length, title, name: cut > 0 ? title.slice(0, cut + 1) : title, more: cut > 0 ? title.slice(cut + 2) : '',
    open: (again = false) => { if (!open.isPending) open.mutate(again); }, opening: open.isPending,
  };
}
