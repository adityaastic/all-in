import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { articlesApi } from "@/services/articlesApi";
import { Article } from "@/types/article";
import { FileText, TrendingUp, Clock, Plus, ArrowRight, Globe, Tag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval, isWithinInterval } from "date-fns";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const CHART_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--chart-2, 160 60% 45%))",
  "hsl(var(--chart-3, 30 80% 55%))",
  "hsl(var(--chart-4, 280 65% 60%))",
  "hsl(var(--chart-5, 340 75% 55%))",
];

export default function AdminDashboard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    articlesApi.getAll().then((res) => {
      if (res.success) setArticles(res.data);
    }).finally(() => setIsLoading(false));
  }, []);

  const recentArticles = useMemo(() =>
    [...articles]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5),
    [articles]
  );

  // Monthly creation trend (last 6 months)
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const months = eachMonthOfInterval({ start: subMonths(now, 5), end: now });
    return months.map((month) => {
      const interval = { start: startOfMonth(month), end: endOfMonth(month) };
      const created = articles.filter((a) =>
        isWithinInterval(new Date(a.createdAt), interval)
      ).length;
      const updated = articles.filter((a) =>
        isWithinInterval(new Date(a.updatedAt), interval)
      ).length;
      return { month: format(month, "MMM yy"), created, updated };
    });
  }, [articles]);

  // HTTP method distribution
  const methodDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    articles.forEach((a) => {
      const m = a.apiUsage?.method || "GET";
      counts[m] = (counts[m] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [articles]);

  // Top keywords
  const topKeywords = useMemo(() => {
    const counts: Record<string, number> = {};
    articles.forEach((a) => {
      a.seoMetadata?.keywords?.forEach((k) => {
        counts[k] = (counts[k] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([keyword, count]) => ({ keyword, count }));
  }, [articles]);

  // Route prefix distribution
  const routeDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    articles.forEach((a) => {
      const parts = (a.routePath || "").split("/").filter(Boolean);
      const prefix = parts[0] ? `/${parts[0]}` : "/other";
      counts[prefix] = (counts[prefix] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [articles]);

  const stats = [
    { label: "Total Articles", value: articles.length, icon: FileText, color: "text-primary", bg: "bg-primary/10" },
    { label: "This Month", value: articles.filter(a => {
      const d = new Date(a.createdAt);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length, icon: TrendingUp, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "Unique Routes", value: new Set(articles.map(a => (a.routePath || "").split("/").filter(Boolean)[0])).size, icon: Globe, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Last Updated", value: recentArticles[0] ? format(new Date(recentArticles[0].updatedAt), "MMM d") : "N/A", icon: Clock, color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
        <p className="text-sm font-medium text-foreground mb-1">{label}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="text-xs text-muted-foreground">
            <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ backgroundColor: entry.color }} />
            {entry.name}: <span className="font-medium text-foreground">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Overview of your content management</p>
        </div>
        <Button onClick={() => navigate("/admin/articles")} className="gap-2">
          <Plus className="h-4 w-4" />
          New Article
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="relative overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{stat.label}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {isLoading ? "—" : stat.value}
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Area chart - creation trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Article Trend</CardTitle>
            <CardDescription>Created vs updated articles over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[260px] rounded-lg bg-muted animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={monthlyTrend}>
                  <defs>
                    <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorUpdated" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2, 160 60% 45%))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--chart-2, 160 60% 45%))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="created" name="Created" stroke="hsl(var(--primary))" fill="url(#colorCreated)" strokeWidth={2} />
                  <Area type="monotone" dataKey="updated" name="Updated" stroke="hsl(var(--chart-2, 160 60% 45%))" fill="url(#colorUpdated)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Pie chart - HTTP methods */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">API Methods</CardTitle>
            <CardDescription>Distribution of HTTP methods used</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[260px] rounded-lg bg-muted animate-pulse" />
            ) : methodDistribution.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-16">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={methodDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                    style={{ fontSize: 11 }}
                  >
                    {methodDistribution.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Bar chart - route categories */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Route Categories</CardTitle>
            <CardDescription>Articles grouped by route prefix</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[220px] rounded-lg bg-muted animate-pulse" />
            ) : routeDistribution.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-12">No data yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={routeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" name="Articles" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {routeDistribution.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Top keywords */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Top Keywords
            </CardTitle>
            <CardDescription>Most frequently used SEO keywords</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 rounded bg-muted animate-pulse" />
                ))}
              </div>
            ) : topKeywords.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-12">No keywords found</p>
            ) : (
              <div className="space-y-2.5">
                {topKeywords.map((item, i) => {
                  const max = topKeywords[0].count;
                  const pct = max > 0 ? (item.count / max) * 100 : 0;
                  return (
                    <div key={item.keyword} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-foreground font-medium truncate">{item.keyword}</span>
                        <span className="text-muted-foreground text-xs shrink-0 ml-2">{item.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-secondary overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent articles */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-base">Recent Articles</CardTitle>
            <CardDescription>Latest updates to your content</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/articles")} className="gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-lg bg-muted animate-pulse" />
              ))}
            </div>
          ) : recentArticles.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No articles yet. Create your first one!</p>
          ) : (
            <div className="space-y-2">
              {recentArticles.map((article) => (
                <div
                  key={article._id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer"
                  onClick={() => navigate("/admin/articles")}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{article.title}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(article.updatedAt), "MMM d, yyyy")}</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="font-mono text-xs shrink-0">
                    {article.routePath}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
