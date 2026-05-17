import {
  Globe,
  ShoppingBag,
  Star,
  TrendingUp,
  Image,
  Settings,
  BarChart2,
} from "lucide-react";
const shoeImg =
  "https://images.pexels.com/photos/4668508/pexels-photo-4668508.jpeg";

const bagImg =
  "https://images.pexels.com/photos/33425499/pexels-photo-33425499.jpeg";

const tanneryImg =
  "https://images.pexels.com/photos/7652145/pexels-photo-7652145.jpeg";

const SECTIONS = [
  { id: "hero", label: "Hero Banner", status: "published", views: 1240 },
  {
    id: "featured",
    label: "Featured Products",
    status: "published",
    views: 890,
  },
  { id: "about", label: "About Us", status: "draft", views: 0 },
  {
    id: "testimonials",
    label: "Testimonials",
    status: "published",
    views: 560,
  },
  { id: "contact", label: "Contact Form", status: "published", views: 320 },
];

export default function Website() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Website & E-Commerce
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your leather goods online storefront
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-card border border-card-border rounded-xl p-4">
          <Globe size={18} className="text-primary mb-2" />
          <p className="text-2xl font-bold text-foreground">3,012</p>
          <p className="text-muted-foreground text-xs">Monthly Visitors</p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <ShoppingBag size={18} className="text-green-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">48</p>
          <p className="text-muted-foreground text-xs">Online Orders</p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <Star size={18} className="text-amber-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">4.8</p>
          <p className="text-muted-foreground text-xs">Avg Rating</p>
        </div>
        <div className="bg-card border border-card-border rounded-xl p-4">
          <TrendingUp size={18} className="text-blue-500 mb-2" />
          <p className="text-2xl font-bold text-foreground">12.4%</p>
          <p className="text-muted-foreground text-xs">Conversion Rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Page sections */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide text-muted-foreground">
            Page Sections
          </h2>
          <div className="space-y-2">
            {SECTIONS.map((s) => (
              <div
                key={s.id}
                className="bg-card border border-card-border rounded-xl p-4 flex items-center justify-between"
                data-testid={`section-${s.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    <Image size={14} className="text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">
                      {s.label}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className={`text-xs px-1.5 py-0.5 rounded-full ${s.status === "published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}
                      >
                        {s.status}
                      </span>
                      {s.views > 0 && (
                        <span className="text-xs text-muted-foreground">
                          {s.views.toLocaleString()} views
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    className="text-xs px-3 py-1.5 border border-border rounded-lg text-foreground hover:bg-muted transition-colors"
                    data-testid={`button-edit-section-${s.id}`}
                  >
                    Edit
                  </button>
                  {s.status === "draft" ? (
                    <button className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                      Publish
                    </button>
                  ) : (
                    <button className="text-xs px-3 py-1.5 border border-border rounded-lg text-muted-foreground hover:bg-muted transition-colors">
                      Unpublish
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Product showcase */}
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide text-muted-foreground mt-6">
            Featured Products
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              {
                name: "Oxford Dress Shoe",
                price: 185,
                img: shoeImg,
                featured: true,
              },
              {
                name: "Executive Briefcase",
                price: 320,
                img: bagImg,
                featured: true,
              },
              {
                name: "Tanned Cowhide",
                price: 420,
                img: tanneryImg,
                featured: false,
              },
            ].map((p, i) => (
              <div
                key={i}
                className="bg-card border border-card-border rounded-xl overflow-hidden"
                data-testid={`featured-product-${i}`}
              >
                <div className="h-28 overflow-hidden">
                  <img
                    src={p.img}
                    alt={p.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-3">
                  <p className="font-medium text-foreground text-xs line-clamp-1">
                    {p.name}
                  </p>
                  <p className="text-primary font-bold text-sm mt-1">
                    ${p.price}
                  </p>
                  <button
                    className={`mt-2 w-full text-xs py-1 rounded-lg transition-colors ${p.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border text-foreground hover:bg-muted"}`}
                  >
                    {p.featured ? "Featured ✓" : "Add to Featured"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Settings panel */}
        <div className="space-y-4">
          <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide text-muted-foreground">
            Store Settings
          </h2>
          <div className="bg-card border border-card-border rounded-xl p-4 space-y-4">
            {[
              {
                label: "Online Store",
                enabled: true,
                desc: "Accept online orders",
              },
              {
                label: "Product Reviews",
                enabled: true,
                desc: "Show customer reviews",
              },
              {
                label: "Live Chat",
                enabled: false,
                desc: "WhatsApp integration",
              },
              {
                label: "SEO Optimization",
                enabled: true,
                desc: "Meta tags & sitemaps",
              },
              {
                label: "Multi-currency",
                enabled: false,
                desc: "KES, USD, EUR",
              },
            ].map((s) => (
              <div key={s.label} className="flex items-center justify-between">
                <div>
                  <p className="text-foreground text-sm font-medium">
                    {s.label}
                  </p>
                  <p className="text-muted-foreground text-xs">{s.desc}</p>
                </div>
                <div
                  className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${s.enabled ? "bg-primary" : "bg-muted"}`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${s.enabled ? "translate-x-4" : "translate-x-0.5"}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-card border border-card-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground text-sm mb-3">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <button
                className="w-full text-sm py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                data-testid="button-preview-site"
              >
                Preview Website
              </button>
              <button
                className="w-full text-sm py-2 border border-border text-foreground rounded-lg hover:bg-muted transition-colors"
                data-testid="button-seo-settings"
              >
                SEO Settings
              </button>
              <button
                className="w-full text-sm py-2 border border-border text-foreground rounded-lg hover:bg-muted transition-colors"
                data-testid="button-analytics"
              >
                View Analytics
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
