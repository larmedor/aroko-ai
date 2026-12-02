export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
      <div className="space-y-4 text-muted-foreground">
        <p>Aroko AI stores account information, projects, generated content, generation history, and export records in Supabase.</p>
        <p>Prompts and project details may be sent to the configured AI provider for content generation. Do not submit secrets or sensitive personal information to AI prompts.</p>
        <p>Supabase account controls and row-level security policies restrict private project access. Account deletion removes associated account data according to database cascade rules.</p>
      </div>
    </main>
  )
}
