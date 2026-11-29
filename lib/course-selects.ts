import { Prisma } from '@prisma/client';
import { publicInstructorSelect, publicStudentSelect } from '@/lib/public-selects';

/**
 * Scalar course fields that are safe to expose publicly.
 */
const publicCourseFields = Prisma.validator<Prisma.CourseSelect>()({
  id: true,
  title: true,
  slug: true,
  content: true,
  description: true,
  isFree: true,
  difficultyLevel: true,
  duration: true,
  createdAt: true,
  views: true,
  subscriptionPrice: true,
  language: true,
  numberOfLessons: true,
  tags: true,
  review: true,
  updatedAt: true,
  publishedAt: true,
});

const publicCategorySelect = Prisma.validator<Prisma.CategorySelect>()({
  id: true,
  name: true,
  slug: true,
  imageFile: true,
  isSubCategory: true,
});

const publicSkillLevelSelect = Prisma.validator<Prisma.SkillLevelSelect>()({
  id: true,
  name: true,
  slug: true,
});

/**
 * Curriculum preview. Lesson bodies and video URLs are gated behind
 * authentication/enrollment and must not be exposed by public course APIs.
 */
const publicChapterSelect = Prisma.validator<Prisma.ChapterSelect>()({
  id: true,
  title: true,
  slug: true,
  description: true,
  number: true,
  lessons: {
    select: {
      id: true,
      title: true,
      slug: true,
      number: true,
      poster: true,
    },
    orderBy: { number: 'asc' },
  },
});

/**
 * Fields used by the public course catalog (`GET /api/courses`).
 */
export const publicCourseListSelect = Prisma.validator<Prisma.CourseSelect>()({
  ...publicCourseFields,
  instructor: { select: publicInstructorSelect },
  category: { select: publicCategorySelect },
  skillLevel: { select: publicSkillLevelSelect },
  media: { select: { id: true, imageFile: true } },
  chapters: {
    select: publicChapterSelect,
    orderBy: { number: 'asc' },
  },
});

/**
 * Fields used by the public course details endpoint
 * (`GET /api/courses/[slug]`).
 */
export const publicCourseDetailSelect = Prisma.validator<Prisma.CourseSelect>()({
  ...publicCourseFields,
  instructor: { select: publicInstructorSelect },
  category: { select: publicCategorySelect },
  skillLevel: { select: publicSkillLevelSelect },
  media: {
    select: {
      id: true,
      videoUrl: true,
      mp4File: true,
      webMFile: true,
      oggFile: true,
      imageFile: true,
    },
  },
  chapters: {
    select: publicChapterSelect,
    orderBy: { number: 'asc' },
  },
  reviews: {
    select: {
      id: true,
      rating: true,
      createdAt: true,
      message: true,
      student: { select: publicStudentSelect },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  },
  faqs: {
    select: {
      id: true,
      question: true,
      answer: true,
    },
  },
});
