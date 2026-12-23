import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth/session';
import { PageContainer } from '@/components/ui';
import { PostEditorForm } from '@/features/community/PostEditorForm';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(['CANDIDATE', 'COMPANY']);
  const { id } = await params;
  const post = await db().post.findFirst({ where: { id, authorId: user.id } });
  if (!post) notFound();
  return (
    <PageContainer as="section" style={{ paddingTop: 32, maxWidth: 820 }}>
      <h1 style={{ fontSize: 32, fontWeight: 800 }}>Modifier la publication</h1>
      <div className="card" style={{ marginTop: 24, padding: 28 }}>
        <PostEditorForm cancelHref="/communaute" initial={{ id: post.id, category: post.category, title: post.title, content: post.content }} />
      </div>
    </PageContainer>
  );
}
