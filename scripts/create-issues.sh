#!/bin/zsh
# Creates 20 GitHub issues for Task-App-RBAC
# Usage: GITHUB_TOKEN=ghp_xxx zsh scripts/create-issues.sh

REPO="Madhup73488/Task-App-RBAC"
TOKEN="${GITHUB_TOKEN}"

if [[ -z "$TOKEN" ]]; then
  echo "❌ Set GITHUB_TOKEN first: export GITHUB_TOKEN=ghp_your_token"
  exit 1
fi

create_issue() {
  local title="$1"
  local body="$2"
  local labels="$3"

  curl -s -X POST \
    -H "Authorization: token $TOKEN" \
    -H "Accept: application/vnd.github.v3+json" \
    https://api.github.com/repos/$REPO/issues \
    -d "{\"title\": $(echo "$title" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read().strip()))'), \"body\": $(echo "$body" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read().strip()))'), \"labels\": $labels}" \
    | python3 -c "import sys,json; d=json.load(sys.stdin); print('  ✅ #' + str(d.get('number','?')) + ' ' + d.get('title','error: ' + str(d)))"
}

echo "🚀 Creating issues for $REPO..."
echo ""

echo "📦 [BEGINNER] Basic UI & UX fixes"

create_issue \
  "Add loading spinner on login/register button while submitting" \
  "## Description\nThe login and register forms have no visual feedback during submission. Users can click the button multiple times.\n\n## Expected Behavior\n- Disable the submit button on click\n- Show a spinner/loading state inside the button\n- Re-enable on success or error\n\n## Labels\n\`good first issue\` \`ui\`" \
  '["good first issue", "enhancement"]'

create_issue \
  "Show empty state illustration when project list is empty" \
  "## Description\nWhen a user has no projects, the page shows a blank area with no guidance.\n\n## Expected Behavior\nShow an empty state with an icon, message like \"No projects yet\", and a CTA button to create one.\n\n## Labels\n\`good first issue\` \`ui\`" \
  '["good first issue", "enhancement"]'

create_issue \
  "Add character counter to comment textarea" \
  "## Description\nUsers have no idea how long their comment is while typing.\n\n## Expected Behavior\nShow a live character counter below the comment textarea (e.g. \`120 / 1000\`).\n\n## Labels\n\`good first issue\` \`ui\`" \
  '["good first issue", "enhancement"]'

create_issue \
  "Prevent empty ticket title from being submitted" \
  "## Description\nThe ticket form currently allows submission with a blank title or only whitespace.\n\n## Expected Behavior\nTrim the title value and show an inline validation error if empty before submitting.\n\n## Labels\n\`good first issue\` \`bug\`" \
  '["good first issue", "bug"]'

create_issue \
  "Add success toast notification after form submissions" \
  "## Description\nForms (login, create project, create ticket, add comment) give no confirmation feedback on success.\n\n## Expected Behavior\nShow a brief toast notification (e.g. \"Project created!\") after successful actions.\n\n## Labels\n\`good first issue\` \`ui\`" \
  '["good first issue", "enhancement"]'

create_issue \
  "Show full project name in tooltip when truncated" \
  "## Description\nLong project names get cut off in the sidebar and cards with no way to read the full name.\n\n## Expected Behavior\nAdd a native \`title\` attribute or custom tooltip showing the full name on hover.\n\n## Labels\n\`good first issue\` \`ui\`" \
  '["good first issue", "enhancement"]'

create_issue \
  "Add confirmation modal before deleting a project or ticket" \
  "## Description\nClicking delete immediately removes the item with no warning. This is destructive and irreversible.\n\n## Expected Behavior\nShow a confirm modal (\"Are you sure? This action cannot be undone\") before proceeding with deletion.\n\n## Labels\n\`good first issue\` \`ux\`" \
  '["good first issue", "enhancement"]'

echo ""
echo "🛠️ [INTERMEDIATE] Improvements"

create_issue \
  "Persist active project selection in localStorage" \
  "## Description\nEvery time the page is refreshed, the user loses their active project context and is sent back to the dashboard.\n\n## Expected Behavior\nStore the last active project ID in \`localStorage\` and restore it on page load.\n\n## Labels\n\`enhancement\`" \
  '["enhancement"]'

create_issue \
  "Close modals with Escape key" \
  "## Description\nModals (invite, confirm, create ticket) can only be closed by clicking the X button.\n\n## Expected Behavior\nAdd a \`keydown\` event listener for \`Escape\` to close any open modal.\n\n## Labels\n\`enhancement\` \`ux\`" \
  '["enhancement"]'

create_issue \
  "Add ticket filtering by status and assignee" \
  "## Description\nThe ticket list shows all tickets with no way to narrow them down on large projects.\n\n## Expected Behavior\nAdd filter controls above the ticket list to filter by status (Open/In Progress/Done) and assignee.\n\n## Labels\n\`enhancement\` \`feature\`" \
  '["enhancement", "feature"]'

create_issue \
  "Add pagination to ticket list" \
  "## Description\nAll tickets are fetched and rendered at once, which will degrade performance on large projects.\n\n## Expected Behavior\nImplement pagination (or infinite scroll) on the ticket list — default page size 20.\n\n## Labels\n\`enhancement\` \`performance\`" \
  '["enhancement"]'

create_issue \
  "Sort and display members list alphabetically" \
  "## Description\nProject members are displayed in insertion order, making it hard to find someone in large teams.\n\n## Expected Behavior\nSort the members list alphabetically by name on both the frontend display and optionally in the API response.\n\n## Labels\n\`enhancement\`" \
  '["enhancement"]'

create_issue \
  "Add filter by action type on activity log" \
  "## Description\nThe activity log shows all actions (create, update, delete, comment) mixed together with no way to filter.\n\n## Expected Behavior\nAdd a dropdown to filter activity log entries by action type.\n\n## Labels\n\`enhancement\` \`feature\`" \
  '["enhancement", "feature"]'

create_issue \
  "Show relative timestamps (e.g. 2 hours ago) on tickets and comments" \
  "## Description\nTimestamps are shown as full ISO date strings which are hard to read at a glance.\n\n## Expected Behavior\nDisplay relative time (\"2 hours ago\", \"3 days ago\") using a utility like \`date-fns\` or a custom helper. Show absolute date on hover.\n\n## Labels\n\`enhancement\` \`ui\`" \
  '["enhancement"]'

echo ""
echo "🚀 [FEATURE] New functionality"

create_issue \
  "Add priority levels to tickets (Low / Medium / High / Critical)" \
  "## Description\nTickets currently have no priority field, making it hard to triage work.\n\n## Tasks\n- [ ] Add \`priority\` column to tickets table in DB schema\n- [ ] Update ticket create/edit forms with priority selector\n- [ ] Display priority badge on ticket cards\n- [ ] Add priority to ticket filters\n\n## Labels\n\`feature\`" \
  '["feature"]'

create_issue \
  "Add due date field to tickets" \
  "## Description\nTickets have no deadline tracking.\n\n## Tasks\n- [ ] Add \`due_date\` column to tickets table\n- [ ] Add date picker to ticket form\n- [ ] Display due date on ticket card (highlight red if overdue)\n- [ ] Include due date in ticket API responses\n\n## Labels\n\`feature\`" \
  '["feature"]'

create_issue \
  "Implement ticket search by title or description" \
  "## Description\nThere is no way to search for a specific ticket within a project.\n\n## Tasks\n- [ ] Add search input above ticket list\n- [ ] Debounce input and filter tickets client-side (or add search query param to API)\n- [ ] Highlight matched text in results\n\n## Labels\n\`feature\`" \
  '["feature"]'

create_issue \
  "Add project-level statistics dashboard" \
  "## Description\nProject owners have no high-level view of progress.\n\n## Tasks\n- [ ] Add stats section to project page: total tickets, open, in-progress, done counts\n- [ ] Add a simple progress bar showing % completion\n- [ ] Fetch counts from a dedicated API endpoint for performance\n\n## Labels\n\`feature\`" \
  '["feature"]'

create_issue \
  "Implement dark / light mode toggle" \
  "## Description\nThe app is light-mode only with no way for users to switch to dark mode.\n\n## Tasks\n- [ ] Add theme context using React Context API\n- [ ] Persist preference in \`localStorage\`\n- [ ] Use Tailwind \`dark:\` variants for all major UI components\n- [ ] Add toggle button to sidebar/header\n\n## Labels\n\`feature\` \`ui\`" \
  '["feature", "enhancement"]'

create_issue \
  "Send email notification when a user is assigned to a ticket" \
  "## Description\nUsers are not notified when they get assigned to a ticket, requiring them to check the app manually.\n\n## Tasks\n- [ ] Trigger email via Brevo in ticket assignment service\n- [ ] Include ticket title, project name, and link in the email\n- [ ] Add \`notify_on_assign\` user preference flag (opt-out)\n\n## Labels\n\`feature\` \`backend\`" \
  '["feature"]'

echo ""
echo "✅ Done! Check your issues at https://github.com/$REPO/issues"
