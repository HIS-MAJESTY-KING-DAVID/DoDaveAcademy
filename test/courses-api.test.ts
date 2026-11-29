import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPrisma = {
  course: {
    findMany: vi.fn(),
    count: vi.fn(),
    findFirst: vi.fn(),
    update: vi.fn(),
  },
};

vi.mock('@/lib/prisma', () => ({ prisma: mockPrisma }));

beforeEach(() => {
  vi.clearAllMocks();
});

describe('public course API data minimization', () => {
  it('does not select credentials or private person data for the catalog', async () => {
    mockPrisma.course.findMany.mockResolvedValue([]);
    mockPrisma.course.count.mockResolvedValue(0);

    const { GET } = await import('@/app/api/courses/route');
    const response = await GET(new Request('http://localhost/api/courses'));
    expect(response.status).toBe(200);

    const query = mockPrisma.course.findMany.mock.calls[0][0];
    const instructor = query.select.instructor.select;
    const instructorUser = instructor.user.select;
    const lesson = query.select.chapters.select.lessons.select;

    expect(query).not.toHaveProperty('include');
    expect(instructorUser).not.toHaveProperty('password');
    expect(instructorUser).not.toHaveProperty('email');
    expect(instructorUser).not.toHaveProperty('roles');
    expect(instructorUser).not.toHaveProperty('isAdmin');
    expect(instructorUser).not.toHaveProperty('cash');
    expect(instructorUser.person.select).not.toHaveProperty('phoneNumber');
    expect(instructorUser.person.select).not.toHaveProperty('address');
    expect(instructorUser.person.select).not.toHaveProperty('invitationCode');
    expect(instructor).not.toHaveProperty('cniRecto');
    expect(instructor).not.toHaveProperty('cniVerso');
    expect(instructor).not.toHaveProperty('cniSelfie');
    expect(instructor).not.toHaveProperty('diploma');
    expect(instructor).not.toHaveProperty('reference');
    expect(lesson).not.toHaveProperty('content');
    expect(lesson).not.toHaveProperty('videoLink');
  });

  it('caps the page size so the catalog cannot be dumped in one request', async () => {
    mockPrisma.course.findMany.mockResolvedValue([]);
    mockPrisma.course.count.mockResolvedValue(0);

    const { GET } = await import('@/app/api/courses/route');
    const response = await GET(new Request('http://localhost/api/courses?limit=100000'));
    expect(response.status).toBe(200);

    expect(mockPrisma.course.findMany.mock.calls[0][0].take).toBe(100);
    const body = await response.json();
    expect(body.meta.limit).toBe(100);
  });

  it('does not select credentials, private person data, or lesson bodies for course details', async () => {
    mockPrisma.course.findFirst.mockResolvedValue({ id: 42, views: 1 });
    mockPrisma.course.update.mockResolvedValue({ views: 2 });

    const { GET } = await import('@/app/api/courses/[slug]/route');
    const response = await GET(new Request('http://localhost/api/courses/react-basics'), {
      params: Promise.resolve({ slug: 'react-basics' }),
    });
    expect(response.status).toBe(200);

    const query = mockPrisma.course.findFirst.mock.calls[0][0];
    const instructor = query.select.instructor.select;
    const reviewerUser = query.select.reviews.select.student.select.user.select;
    const lesson = query.select.chapters.select.lessons.select;

    expect(query).not.toHaveProperty('include');
    expect(instructor.user.select).not.toHaveProperty('password');
    expect(instructor.user.select).not.toHaveProperty('email');
    expect(instructor.user.select).not.toHaveProperty('roles');
    expect(instructor).not.toHaveProperty('cniRecto');
    expect(instructor).not.toHaveProperty('cniVerso');
    expect(instructor).not.toHaveProperty('cniSelfie');
    expect(reviewerUser).not.toHaveProperty('password');
    expect(reviewerUser).not.toHaveProperty('email');
    expect(reviewerUser).not.toHaveProperty('roles');
    expect(lesson).not.toHaveProperty('content');
    expect(lesson).not.toHaveProperty('videoLink');
  });
});
