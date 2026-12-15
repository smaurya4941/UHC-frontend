import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { blogPosts } from "@/features/home/blog";

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-4xl px-5 py-10 md:px-8 md:py-16">
      <Link href="/#home-blog" className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-blue hover:underline">
        <Icon name="arrowLeft" className="h-4 w-4" /> Back to UHC blog
      </Link>
      <p className="mt-6 text-sm font-semibold text-brand-teal-dark">{post.category} · Sample guide</p>
      <h1 className="mt-2 text-4xl leading-tight font-bold text-balance text-brand-navy md:text-5xl">{post.title}</h1>
      <p className="mt-4 text-lg text-slate-600">{post.summary}</p>
      <div className="relative my-8 aspect-[16/8] overflow-hidden rounded-2xl bg-surface">
        <Image src={post.image} alt="" fill sizes="(max-width: 900px) 100vw, 832px" className="object-cover" />
      </div>
      <div className="max-w-2xl space-y-7">
        {post.sections.map(({ title, text }) => (
          <section key={title}>
            <h2 className="text-2xl font-bold text-brand-navy">{title}</h2>
            <p className="mt-2 text-slate-700">{text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
