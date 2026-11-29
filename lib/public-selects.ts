import { Prisma } from '@prisma/client';

/**
 * Public identity fields for a person.
 *
 * Contact details, birth date, address, invitation data, and internal
 * identifiers must never be returned by a public API.
 */
export const publicPersonSelect = Prisma.validator<Prisma.PersonSelect>()({
  pseudo: true,
  firstName: true,
  lastName: true,
  avatar: true,
});

/**
 * Public identity for a user account.
 *
 * Credentials (`password`), contact details (`email`), authorization data
 * (`roles`, `isAdmin`), account state (`isVerified`, `isBlocked`), and wallet
 * balances are deliberately excluded.
 */
export const publicUserSelect = Prisma.validator<Prisma.UserSelect>()({
  person: { select: publicPersonSelect },
});

/**
 * Public user identity that also includes the numeric user id.
 *
 * This is appropriate for authenticated UI features that need a stable key
 * (for example, chat participants) but still must not receive credentials,
 * contact details, roles, or account state.
 */
export const publicUserWithIdSelect = Prisma.validator<Prisma.UserSelect>()({
  id: true,
  person: { select: publicPersonSelect },
});

/**
 * Public participant data for authenticated chat features.
 */
export const publicParticipantSelect = Prisma.validator<Prisma.ParticipantSelect>()({
  id: true,
  conversationId: true,
  userId: true,
  joinedAt: true,
  user: { select: publicUserWithIdSelect },
});

/**
 * Public member data for course forum responses.
 */
export const publicMemberSelect = Prisma.validator<Prisma.MemberSelect>()({
  id: true,
  userId: true,
  user: { select: publicUserWithIdSelect },
});

/**
 * User data returned to authenticated staff (admins/instructors).
 *
 * Staff may need a student's email for administration, but credentials,
 * roles, and account state must never leave the database.
 */
export const staffUserSelect = Prisma.validator<Prisma.UserSelect>()({
  id: true,
  email: true,
  person: { select: publicPersonSelect },
});

/**
 * Student data returned to authenticated staff.
 */
export const staffStudentSelect = Prisma.validator<Prisma.StudentSelect>()({
  id: true,
  user: { select: staffUserSelect },
});

/**
 * Public instructor profile.
 *
 * Identity documents (`cniRecto`, `cniVerso`, `cniSelfie`, `diploma`),
 * references, schedules, institution/category links, and moderation state are
 * deliberately excluded.
 */
export const publicInstructorSelect = Prisma.validator<Prisma.InstructorSelect>()({
  id: true,
  details: true,
  aboutMe: true,
  isCertified: true,
  user: { select: publicUserSelect },
});

/**
 * Public student identity used for course reviews.
 *
 * Enrollment references, institution links, premium status, and join dates are
 * deliberately excluded.
 */
export const publicStudentSelect = Prisma.validator<Prisma.StudentSelect>()({
  user: { select: publicUserSelect },
});
