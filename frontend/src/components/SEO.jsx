import React from 'react'
import { Helmet } from 'react-helmet-async'

function SEO({ 
    title, 
    description, 
    image, 
    url, 
    type = 'website',
    keywords = [],
    author = 'FSC NGO Portal',
    publishedTime,
    modifiedTime
}) {
    const siteName = 'FSC NGO Portal'
    const defaultDescription = 'Empowering communities, changing lives through sustainable development and social impact programs.'
    const defaultImage = '/og-image.jpg'
    const fullUrl = url ? `${window.location.origin}${url}` : window.location.href

    const metaTags = [
        { name: 'description', content: description || defaultDescription },
        { name: 'keywords', content: keywords.join(', ') || 'NGO, charity, donation, programs, events' },
        { name: 'author', content: author },
        { name: 'robots', content: 'index, follow' },
        
        { property: 'og:type', content: type },
        { property: 'og:site_name', content: siteName },
        { property: 'og:title', content: title || siteName },
        { property: 'og:description', content: description || defaultDescription },
        { property: 'og:image', content: image || defaultImage },
        { property: 'og:url', content: fullUrl },
        
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title || siteName },
        { name: 'twitter:description', content: description || defaultDescription },
        { name: 'twitter:image', content: image || defaultImage },
        { name: 'twitter:site', content: '@fscngo' }
    ]

    if (publishedTime) {
        metaTags.push({ property: 'article:published_time', content: publishedTime })
    }

    if (modifiedTime) {
        metaTags.push({ property: 'article:modified_time', content: modifiedTime })
    }

    const linkTags = [
        { rel: 'canonical', href: fullUrl }
    ]

    return (
        <Helmet>
            <title>{title ? `${title} | ${siteName}` : siteName}</title>
            
            {metaTags.map((tag, index) => (
                <meta 
                    key={index}
                    {...(tag.name && { name: tag.name })}
                    {...(tag.property && { property: tag.property })}
                    content={tag.content}
                />
            ))}
            
            {linkTags.map((tag, index) => (
                <link 
                    key={`link-${index}`}
                    {...tag}
                />
            ))}
        </Helmet>
    )
}

export default SEO
