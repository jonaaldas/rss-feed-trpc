import { createFileRoute, Link, useLocation } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useTRPC } from '../../utils/trpc'
import { ArrowLeft, ExternalLink, Calendar, User } from 'lucide-react'
import { Button } from '../components/ui/button'

export const Route = createFileRoute('/$feedSlug/$articleSlug')({
  component: ArticleView,
})

function ArticleView() {
  // const { feedSlug, articleSlug } = Route.useParams()
  const location = useLocation()
  const { feedId, itemIndex } = (location.state as unknown as { feedId: string, itemIndex: number }) || {}
  
  const trpc = useTRPC()
  const feedsQuery = useQuery(trpc.getAllFeeds.queryOptions())
  
  const feed = feedsQuery.data?.find(f => f._id === feedId)
  const article = feed?.feedItems?.[itemIndex]
  
  if (!feed || !article) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link to={feedId ? "/feed/$feedId" : "/"} params={feedId ? { feedId } : undefined}>
            <Button variant="ghost" className="mb-8 hover:bg-muted/50 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to feeds
            </Button>
          </Link>
          <div className="text-center py-20">
            <div className="bg-background/60 backdrop-blur-sm rounded-2xl border border-border/50 shadow-xl p-12">
              <h1 className="text-3xl font-bold text-foreground mb-4">Article Not Found</h1>
              <p className="text-muted-foreground text-lg">The article you're looking for could not be found.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  // Get article content - prioritize content:encoded, then content, then contentSnippet
  const getArticleContent = () => {
    // Check for content:encoded first (common in many RSS feeds)
    if (article['content:encoded']) {
      return article['content:encoded'];
    }
    // Then check for regular content field
    if (article.content) {
      return article.content;
    }
    // Fall back to contentSnippet if no full content available
    return null;
  };

  const articleContent = getArticleContent();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <nav className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <Link to="/feed/$feedId" params={{ feedId }}>
            <Button variant="ghost" className="hover:bg-muted/50 transition-colors">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to {feed.title}
            </Button>
          </Link>
          
          {article.link && (
            <Button variant="outline" className="bg-background/50 backdrop-blur-sm hover:bg-background/80 transition-all" asChild>
              <a href={article.link} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                Read Original
              </a>
            </Button>
          )}
        </nav>
      
        {/* Article */}
        <article>
          <header className="mb-8">
            <div className="space-y-6">
              {/* Title */}
              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-foreground">
                {article.title}
              </h1>
              
              {/* Source badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-medium">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                {feed.title}
              </div>
              
              {/* Metadata */}
              <div className="flex flex-wrap items-center gap-6 text-muted-foreground">
                {article.pubDate && (
                  <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-lg">
                    <Calendar className="h-4 w-4 text-primary" />
                    <time className="text-sm font-medium">
                      {new Date(article.pubDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </time>
                  </div>
                )}
                
                {(article.creator || article.author) && (
                  <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-lg">
                    <User className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">
                      {article.creator || article.author}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Categories */}
              {article.categories && article.categories.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {article.categories.map((category: string, idx: number) => (
                    <span 
                      key={idx} 
                      className="px-3 py-1.5 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-lg text-xs font-medium transition-colors border border-border/50"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </header>
        
          {/* Article Content */}
          <div className="mt-8">
            {articleContent ? (
              <div 
                className="prose prose-lg dark:prose-invert max-w-none
                           prose-headings:font-bold prose-headings:text-foreground prose-headings:tracking-tight prose-headings:scroll-mt-20
                           prose-h1:text-4xl prose-h1:mb-8 prose-h1:mt-10 prose-h1:leading-tight prose-h1:border-b prose-h1:border-border/30 prose-h1:pb-4
                           prose-h2:text-3xl prose-h2:mb-6 prose-h2:mt-8 prose-h2:border-b prose-h2:border-border/50 prose-h2:pb-3 prose-h2:leading-tight prose-h2:text-primary
                           prose-h3:text-2xl prose-h3:mb-5 prose-h3:mt-7 prose-h3:leading-tight prose-h3:text-foreground prose-h3:font-semibold prose-h3:border-l-4 prose-h3:border-primary prose-h3:pl-4 prose-h3:bg-primary/5 prose-h3:py-2 prose-h3:rounded-r-lg
                           prose-h4:text-xl prose-h4:mb-4 prose-h4:mt-6 prose-h4:leading-tight prose-h4:text-foreground prose-h4:font-semibold
                           prose-h5:text-lg prose-h5:mb-3 prose-h5:mt-5 prose-h5:text-foreground prose-h5:font-medium
                           prose-h6:text-base prose-h6:mb-3 prose-h6:mt-4 prose-h6:text-foreground prose-h6:font-medium prose-h6:uppercase prose-h6:tracking-wide prose-h6:text-sm
                           prose-p:text-base prose-p:leading-relaxed prose-p:mb-6 prose-p:text-foreground/90
                           prose-a:text-primary prose-a:underline prose-a:underline-offset-4 prose-a:decoration-primary/50 hover:prose-a:decoration-primary hover:prose-a:text-primary/80 prose-a:transition-colors
                           prose-strong:font-semibold prose-strong:text-foreground
                           prose-em:italic prose-em:text-foreground/80
                           prose-img:rounded-xl prose-img:shadow-lg prose-img:border prose-img:border-border/50 prose-img:max-w-full prose-img:h-auto prose-img:my-8
                           prose-pre:bg-muted/80 prose-pre:text-muted-foreground prose-pre:p-6 prose-pre:rounded-xl prose-pre:overflow-x-auto prose-pre:border prose-pre:border-border/50 prose-pre:shadow-sm
                           prose-code:text-primary prose-code:bg-muted/60 prose-code:px-2 prose-code:py-1 prose-code:rounded-md prose-code:text-sm prose-code:font-medium prose-code:border prose-code:border-border/30
                           prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:pl-6 prose-blockquote:pr-4 prose-blockquote:py-3 prose-blockquote:italic prose-blockquote:bg-muted/30 prose-blockquote:rounded-r-lg prose-blockquote:my-6 prose-blockquote:text-foreground/80
                           prose-ul:list-none prose-ul:ml-0 prose-ul:mb-6 prose-ul:space-y-2
                           prose-ol:list-none prose-ol:ml-0 prose-ol:mb-6 prose-ol:space-y-2 prose-ol:counter-reset-[list-counter]
                           prose-li:relative prose-li:pl-8 prose-li:text-foreground/90 prose-li:leading-relaxed
                           prose-li:before:absolute prose-li:before:left-0 prose-li:before:top-2 prose-li:before:w-1.5 prose-li:before:h-1.5 prose-li:before:bg-primary prose-li:before:rounded-full
                           [&_ol>li]:counter-increment-[list-counter] [&_ol>li:before]:content-[counter(list-counter)] [&_ol>li:before]:w-6 [&_ol>li:before]:h-6 [&_ol>li:before]:bg-primary [&_ol>li:before]:text-primary-foreground [&_ol>li:before]:rounded-full [&_ol>li:before]:text-xs [&_ol>li:before]:font-semibold [&_ol>li:before]:flex [&_ol>li:before]:items-center [&_ol>li:before]:justify-center [&_ol>li:before]:top-0
                           prose-table:border-collapse prose-table:border prose-table:border-border/50 prose-table:rounded-lg prose-table:overflow-hidden prose-table:shadow-sm prose-table:my-8
                           prose-th:border prose-th:border-border/50 prose-th:bg-muted/50 prose-th:px-4 prose-th:py-3 prose-th:font-semibold prose-th:text-left
                           prose-td:border prose-td:border-border/50 prose-td:px-4 prose-td:py-3 prose-td:text-foreground/90
                           prose-hr:border-border/50 prose-hr:my-10 prose-hr:border-t-2
                           [&_input]:border [&_input]:border-border/50 [&_input]:rounded-lg [&_input]:px-4 [&_input]:py-3 [&_input]:bg-background/50 [&_input]:transition-colors [&_input:focus]:border-primary [&_input:focus]:ring-2 [&_input:focus]:ring-primary/20
                           [&_textarea]:border [&_textarea]:border-border/50 [&_textarea]:rounded-lg [&_textarea]:px-4 [&_textarea]:py-3 [&_textarea]:bg-background/50 [&_textarea]:transition-colors [&_textarea:focus]:border-primary [&_textarea:focus]:ring-2 [&_textarea:focus]:ring-primary/20
                           [&_select]:border [&_select]:border-border/50 [&_select]:rounded-lg [&_select]:px-4 [&_select]:py-3 [&_select]:bg-background/50 [&_select]:transition-colors
                           [&_button]:bg-primary [&_button]:text-primary-foreground [&_button]:px-6 [&_button]:py-3 [&_button]:rounded-lg [&_button]:font-medium [&_button]:transition-colors [&_button]:shadow-sm
                           [&_button:hover]:bg-primary/90 [&_button:hover]:shadow-md"
                dangerouslySetInnerHTML={{ __html: articleContent }}
              />
            ) : (
              <div className="space-y-6">
                <div className="prose prose-lg max-w-none">
                  <p className="text-base leading-relaxed text-foreground/80 mb-6">
                    {article.contentSnippet || "No content preview available."}
                  </p>
                </div>
                
                <div className="bg-gradient-to-r from-muted/30 to-muted/10 border border-border/50 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <ExternalLink className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-foreground">
                        Full Content Not Available
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        This RSS feed only provides a preview. Click below to read the complete article on the original website.
                      </p>
                      {article.link && (
                        <a 
                          href={article.link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium text-sm transition-colors group"
                        >
                          Read Full Article
                          <ExternalLink className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        
          {/* Footer metadata */}
          {article.guid && (
            <footer className="mt-8 pt-4 border-t border-border/30">
              <div className="text-xs text-muted-foreground font-mono">
                Article ID: {article.guid}
              </div>
            </footer>
          )}
        </article>
      </div>
    </div>
  )
}