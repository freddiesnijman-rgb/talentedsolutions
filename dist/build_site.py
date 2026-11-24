# -*- coding: utf-8 -*-
import os, sys

def get_header(active_page="home", relative_path=""):
    nav_items = [
        ("Home", "index.html", "home"),
        ("About us", "about.html", "about"),
        ("Pricing", "pricing.html", "pricing"),
        ("Compliance", "compliance.html" if active_page != "home" else "#compliance", "compliance"),
    ]
    
    desktop_nav_html = ""
    drawer_nav_html = ""
    for label, link, page_id in nav_items:
        is_active = "active" if active_page == page_id else ""
        desktop_nav_html += f'<a class="navlink {is_active}" href="{relative_path}{link}">{label}</a>\n        '
        drawer_nav_html += f'<a class="mobile-navlink {is_active}" href="{relative_path}{link}">{label}</a>\n        '
    
    return f'''<!-- Header -->
<header class="site-header">
  <div class="wrap header-inner">
    <a href="{relative_path}index.html" class="brand-link" aria-label="Talented Solutions Homepage">
      <svg viewBox="0 0 200 200" width="50" height="50" role="img" aria-label="Talented Solutions mark">
        <circle cx="100" cy="100" r="92" fill="#F2F4F5" stroke="#2E2E36" stroke-width="2"></circle>
        <ellipse cx="100" cy="100" rx="38" ry="92" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></ellipse>
        <path d="M8,100 Q100,128 192,100" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></path>
        <path d="M8,100 Q100,72 192,100" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></path>
        <g transform="translate(100,105) scale(0.5) translate(-132.7,-116.3)">
          <path d="M239.4,129.2 L216.2,163.2 L187.3,192.6 L175.4,200.8 L150.9,208.7 L148.8,213.7 L139.2,211.1 L131.4,214.5 L114.3,211.0 L98.2,212.3 L68.5,222.3 L58.8,229.1 L51.6,229.5 L44.9,223.1 L39.6,222.8 L32.8,214.7 L32.1,217.2 L24.9,189.7 L30.0,186.4 L29.6,172.6 L0.0,116.9 L7.6,108.0 L13.8,113.0 L16.4,120.7 L33.4,125.4 L41.9,124.1 L56.0,114.9 L56.0,48.3 L69.6,68.1 L68.2,79.1 L71.7,85.4 L83.0,83.6 L98.3,70.1 L102.2,61.5 L109.9,57.3 L124.1,64.5 L136.9,65.4 L147.0,61.2 L151.4,47.0 L159.9,45.5 L169.9,26.7 L184.1,13.3 L206.4,0.0 L212.8,0.2 L220.5,3.3 L225.8,1.1 L234.2,2.9 L245.8,41.1 L244.3,67.7 L231.8,65.6 L226.2,83.9 L235.6,93.7 L244.8,91.7 L248.0,83.7 L260.0,83.9 L254.2,112.0 L250.1,120.1 L239.4,129.2 Z M199.2,123.8 L192.4,118.2 L185.0,121.9 L176.4,129.0 L168.0,140.4 L179.9,154.2 L185.5,152.5 L188.4,146.7 L197.2,143.9 L204.7,129.2 L199.2,123.8 Z" fill="#0E8C8C" fill-rule="evenodd" stroke="#2E2E36" stroke-width="1.2"></path>
        </g>
        <circle cx="125.9" cy="83.9" r="4.5" fill="#FFFFFF" stroke="#2E2E36" stroke-width="1.2"></circle>
      </svg>
      <div class="brand-text-lockup">
        <span class="brand-title">Talented <span class="accent">Solutions</span></span>
        <span class="brand-tagline">South African EOR Made Simple</span>
      </div>
    </a>
    
    <nav class="nav-desktop" aria-label="Main Navigation">
      {desktop_nav_html}
    </nav>
    
    <div class="header-cta">
      <a href="{relative_path}contact.html" class="btn btn-primary btn-sm">Contact us</a>
      <!-- Mobile Three Hamburger Menu Button -->
      <button class="hamburger" id="hamburgerBtn" type="button" aria-label="Toggle navigation" aria-expanded="false">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </div>
  </div>
</header>

<!-- Mobile Navigation Drawer -->
<div class="mobile-nav-backdrop" id="mobileNavBackdrop"></div>
<div class="mobile-nav-drawer" id="mobileNavDrawer" aria-label="Mobile Navigation">
  <button class="mobile-drawer-close" id="mobileDrawerClose" type="button" aria-label="Close navigation">&times;</button>
  <div class="mobile-nav-links">
    {drawer_nav_html}
  </div>
  <a href="{relative_path}contact.html" class="btn btn-primary mobile-drawer-cta" style="width: 100%; margin-bottom: 12px;">Contact us</a>
  <a href="https://wa.me/442039486600" class="btn btn-secondary mobile-drawer-cta" target="_blank" rel="noopener noreferrer" style="width: 100%; margin-bottom: 20px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-color: #25D366; color: #128C7E;">
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" role="img" aria-hidden="true">
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
    </svg>
    Chat on WhatsApp
  </a>
  <div class="mobile-drawer-contact">
    <p><strong>Email:</strong> info@talented-solutions.co.uk</p>
    <p><strong>Phone:</strong> +44 (0) 203 948 6600</p>
  </div>
</div>
'''

def get_footer(relative_path=""):
    return f'''<!-- Floating WhatsApp Button (Bottom-Right) -->
<a href="https://wa.me/442039486600" class="floating-whatsapp" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
  </svg>
  <span>WhatsApp</span>
</a>

<!-- Scroll to top arrow (Lefthand side bottom) -->
<button type="button" class="scroll-top-btn" id="scrollTopBtn" aria-label="Scroll to top">
  <svg viewBox="0 0 24 24" role="img" aria-hidden="true">
    <path d="M12 4l-8 8h5v8h6v-8h5z"/>
  </svg>
</button>

<!-- Footer -->
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a href="{relative_path}index.html" class="footer-brand-link" aria-label="Talented Solutions Homepage">
        <svg viewBox="0 0 200 200" width="50" height="50" role="img" aria-label="Talented Solutions mark">
          <circle cx="100" cy="100" r="92" fill="#F2F4F5" stroke="#2E2E36" stroke-width="2"></circle>
          <ellipse cx="100" cy="100" rx="38" ry="92" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></ellipse>
          <path d="M8,100 Q100,128 192,100" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></path>
          <path d="M8,100 Q100,72 192,100" fill="none" stroke="#2E2E36" stroke-width="1" opacity="0.3"></path>
          <g transform="translate(100,105) scale(0.5) translate(-132.7,-116.3)">
            <path d="M239.4,129.2 L216.2,163.2 L187.3,192.6 L175.4,200.8 L150.9,208.7 L148.8,213.7 L139.2,211.1 L131.4,214.5 L114.3,211.0 L98.2,212.3 L68.5,222.3 L58.8,229.1 L51.6,229.5 L44.9,223.1 L39.6,222.8 L32.8,214.7 L32.1,217.2 L24.9,189.7 L30.0,186.4 L29.6,172.6 L0.0,116.9 L7.6,108.0 L13.8,113.0 L16.4,120.7 L33.4,125.4 L41.9,124.1 L56.0,114.9 L56.0,48.3 L69.6,68.1 L68.2,79.1 L71.7,85.4 L83.0,83.6 L98.3,70.1 L102.2,61.5 L109.9,57.3 L124.1,64.5 L136.9,65.4 L147.0,61.2 L151.4,47.0 L159.9,45.5 L169.9,26.7 L184.1,13.3 L206.4,0.0 L212.8,0.2 L220.5,3.3 L225.8,1.1 L234.2,2.9 L245.8,41.1 L244.3,67.7 L231.8,65.6 L226.2,83.9 L235.6,93.7 L244.8,91.7 L248.0,83.7 L260.0,83.9 L254.2,112.0 L250.1,120.1 L239.4,129.2 Z M199.2,123.8 L192.4,118.2 L185.0,121.9 L176.4,129.0 L168.0,140.4 L179.9,154.2 L185.5,152.5 L188.4,146.7 L197.2,143.9 L204.7,129.2 L199.2,123.8 Z" fill="#0E8C8C" fill-rule="evenodd" stroke="#2E2E36" stroke-width="1.2"></path>
          </g>
          <circle cx="125.9" cy="83.9" r="4.5" fill="#FFFFFF" stroke="#2E2E36" stroke-width="1.2"></circle>
        </svg>
        <div class="brand-text-lockup">
          <span class="brand-title" style="color: #FFFFFF !important;">Talented <span class="accent" style="color: #2ED1C0 !important;">Solutions</span></span>
          <span class="brand-tagline" style="color: #2ED1C0 !important;">SOUTH AFRICAN EOR MADE SIMPLE</span>
        </div>
      </a>
      <p class="footer-group-note">
        Part of the same group as <a href="https://talenthubinternational.com" target="_blank" rel="noopener">TalentHub International</a> and <a href="https://abacusresourcesolutions.co.uk" target="_blank" rel="noopener">Abacus Resource Solutions</a>.
      </p>
      <div class="footer-socials">
        <a href="https://www.linkedin.com/company/talented-solutions-sa/?viewAsMember=true" target="_blank" rel="noopener noreferrer" class="footer-social-link" aria-label="Follow Talented Solutions on LinkedIn" title="Follow Talented Solutions on LinkedIn">
          <svg viewBox="0 0 448 512" role="img" aria-hidden="true">
            <path d="M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z"/>
          </svg>
        </a>
      </div>
    </div>
    <div>
      <p class="footer-heading">Site</p>
      <ul class="footer-links">
        <li><a href="{relative_path}index.html">Home</a></li>
        <li><a href="{relative_path}about.html">About us</a></li>
        <li><a href="{relative_path}pricing.html">Pricing</a></li>
        <li><a href="{relative_path}compliance.html">Compliance</a></li>
      </ul>
    </div>
    <div>
      <p class="footer-heading">Legal</p>
      <ul class="footer-links">
        <li><a href="{relative_path}contact.html">Privacy policy <span class="tbc">(TBC)</span></a></li>
        <li><a href="{relative_path}contact.html">Terms &amp; conditions <span class="tbc">(TBC)</span></a></li>
      </ul>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>&copy; 2026 Talented Solutions Ltd. Draft site for internal review, not for publication.</p>
    <p>Designed by <a href="https://chemcoolweb.co.a" target="_blank" rel="noopener">Chemcoolweb</a></p>
  </div>
</footer>
'''

def placeholder_svg(width=800, height=450, label="Photo Placeholder", spec=""):
    return f'''<div class="photo-placeholder">
  <svg class="photo-placeholder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3" ry="3"></rect>
    <circle cx="8.5" cy="8.5" r="1.5"></circle>
    <polyline points="21 15 16 10 5 21"></polyline>
  </svg>
  <span class="photo-placeholder-title">{label}</span>
  <span class="photo-placeholder-spec">{spec}</span>
</div>'''

def get_faq_items():
    return [
        {
            "question": "Who actually employs the staff member?",
            "answer": "Talented Solutions does. They're permanently employed by us under South African law, while working day to day for you."
        },
        {
            "question": "What's included in the monthly fee?",
            "answer": "Payroll processing, statutory contributions, compliance and ongoing HR support."
        },
        {
            "question": "Can we move them to our own entity later?",
            "answer": "Yes, if you set up your own South African entity down the line, we can support a smooth transition."
        },
        {
            "question": "What if we need to end the arrangement?",
            "answer": "We handle the offboarding in line with South African labour law, including any required notice periods."
        },
        {
            "question": "How quickly can someone start?",
            "answer": "Usually very quickly, dependant on the level of background screening you require."
        }
    ]

def get_faq_schema():
    import json
    items = get_faq_items()
    schema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": item["question"],
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": item["answer"]
                }
            }
            for item in items
        ]
    }
    return f'<script type="application/ld+json">\n{json.dumps(schema, indent=2)}\n</script>'

def get_faq_section():
    items = get_faq_items()
    items_html = ""
    for item in items:
        items_html += f'''      <div class="faq-item">
        <h4>{item["question"]}</h4>
        <p>{item["answer"]}</p>
      </div>\n'''
    return f'''<!-- Frequently Asked Questions (FAQ) -->
<section class="section" id="faq">
  <div class="wrap">
    <h2 class="section-title">Frequently asked questions</h2>
    <p class="section-subtitle">Everything you need to know about employing talent in South Africa with us.</p>
    <div class="faq-wrap">
{items_html}    </div>
  </div>
</section>'''

print("Helper functions ready")

