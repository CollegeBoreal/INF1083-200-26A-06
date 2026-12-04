import { Injectable, signal } from '@angular/core';
import { ApplicationSettings } from '@nativescript/core';
import { Article, Post } from '../models/models';

type PublicArticle = Omit<Article, 'own'> & { ownerId: string };
type PublicPost = Omit<Post, 'own' | 'liked' | 'saved' | 'likes' | 'comments' | 'avatar'> & {
  ownerId: string;
  reactions: string[];
  replies: { accountId: string; label: string }[];
};
interface SharedContent {
  articles: PublicArticle[];
  posts: PublicPost[];
  reports?: { postId: number; reporter: string; reason: string }[];
}
const KEY = 'secondmain.shared.v1';

@Injectable({ providedIn: 'root' })
export class SharedContentService {
  private readonly data = signal<SharedContent>(this.load());
  readonly state = this.data.asReadonly();

  private load(): SharedContent {
    try {
      return JSON.parse(ApplicationSettings.getString(KEY, '{"articles":[],"posts":[]}'));
    } catch {
      return { articles: [], posts: [] };
    }
  }

  private save(content: SharedContent) {
    ApplicationSettings.setString(KEY, JSON.stringify(content));
    this.data.set(content);
  }

  upsertArticle(article: Article, ownerId: string, seller: string) {
    const current = this.data();
    const existing = current.articles.find(item => item.id === article.id);
    if (existing && existing.ownerId !== ownerId) return;
    const { own, ...details } = article;
    const value: PublicArticle = { ...details, ownerId, seller };
    this.save({ ...current, articles: existing
      ? current.articles.map(item => item.id === article.id ? value : item)
      : [value, ...current.articles] });
    return existing?.photos ?? [];
  }

  removeArticle(id: number, ownerId: string) {
    const current = this.data();
    const existing = current.articles.find(item => item.id === id && item.ownerId === ownerId);
    if (!existing) return [];
    this.save({ ...current, articles: current.articles.filter(item => item.id !== id) });
    return existing.photos;
  }

  publishPost(post: Post, ownerId: string) {
    const current = this.data();
    if (current.posts.some(item => item.id === post.id)) return;
    // Seul le contenu destiné au fil est partagé. Les favoris et le profil restent privés.
    const { id, author, text, topic, photo, advice } = post;
    this.save({ ...current, posts: [{ id, author, text, topic, photo, advice, ownerId, reactions: [], replies: [] }, ...current.posts] });
  }

  editPost(post: Post, ownerId: string) {
    this.updatePost(post.id, current => current.ownerId === ownerId
      ? { ...current, text:post.text, topic:post.topic, advice:post.advice } : current);
  }

  removePost(id: number, ownerId: string) {
    const current = this.data();
    const post = current.posts.find(item => item.id === id && item.ownerId === ownerId);
    if (!post) return '';
    this.save({ ...current, posts:current.posts.filter(item => item.id !== id), reports:current.reports?.filter(item => item.postId !== id) });
    return post.photo;
  }

  reportPost(postId: number, reporter: string, reason: string) {
    const current = this.data();
    if (!current.posts.some(post => post.id === postId)) return false;
    const reports = current.reports ?? [];
    if (reports.some(report => report.postId === postId && report.reporter === reporter)) return true;
    this.save({ ...current, reports:[...reports,{ postId,reporter,reason }] });
    return true;
  }

  react(id: number, accountId: string) {
    this.updatePost(id, post => ({ ...post, reactions: post.reactions.includes(accountId)
      ? post.reactions.filter(item => item !== accountId)
      : [...post.reactions, accountId] }));
  }

  comment(id: number, accountId: string, label: string) {
    this.updatePost(id, post => ({ ...post, replies: [...post.replies, { accountId, label }] }));
  }

  private updatePost(id: number, update: (post: PublicPost) => PublicPost) {
    const current = this.data();
    if (!current.posts.some(post => post.id === id)) return;
    this.save({ ...current, posts: current.posts.map(post => post.id === id ? update(post) : post) });
  }

  resetAccount(accountId: string) {
    const current = this.data();
    this.save({
      reports: current.reports?.filter(report => report.reporter !== accountId && !current.posts.some(post => post.id === report.postId && post.ownerId === accountId)),
      articles: current.articles.filter(item => item.ownerId !== accountId),
      posts: current.posts.filter(item => item.ownerId !== accountId).map(post => ({
        ...post,
        reactions: post.reactions.filter(item => item !== accountId),
        replies: post.replies.filter(reply => reply.accountId !== accountId),
      })),
    });
  }
}
