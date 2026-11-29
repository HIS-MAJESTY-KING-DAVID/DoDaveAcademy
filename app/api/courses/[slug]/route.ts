import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { handleApiError } from '@/lib/exceptions';
import { publicCourseDetailSelect } from '@/lib/course-selects';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const course = await prisma.course.findFirst({
      where: {
        slug,
        isPublished: true,
      },
      select: publicCourseDetailSelect,
    });

    if (!course) {
      return NextResponse.json({ message: 'Course not found' }, { status: 404 });
    }

    const updatedCourse = await prisma.course.update({
      where: { id: course.id },
      data: { views: { increment: 1 } },
      select: { views: true },
    });

    return NextResponse.json({ ...course, views: updatedCourse.views });
  } catch (error) {
    return handleApiError(error);
  }
}
