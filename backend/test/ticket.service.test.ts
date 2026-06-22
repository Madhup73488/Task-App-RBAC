import assert from 'assert';

export async function runTests() {
  console.log('Running ticket.service tests');

  const ticketServiceModule = await import('../src/services/ticket.service');
  const { __setTestDependencies, updateTicket } = ticketServiceModule as any;

  // Basic in-memory ticket store for mocking
  const sampleTicket = {
    id: 'ticket-1',
    project_id: 'project-1',
    title: 'Test ticket',
    description: null,
    ticket_type_id: 1,
    status: 'todo',
    priority: 'medium',
    assigned_to: null,
    created_by: 'user-1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as any;

  const mockTicketRepo = {
    getTicketById: async (id: string) => ({ ...sampleTicket, id }),
    updateTicket: async (id: string, fields: any) => ({ ...sampleTicket, id, ...fields }),
    getTicketsByProject: async () => [],
    getTicketsByAssignee: async () => [],
    getAllTicketsForUser: async () => [],
    createTicket: async () => sampleTicket,
    deleteTicket: async () => true,
  };

  const mockActivityRepo = { insertActivity: async () => {} };
  const mockProjectRepo = { getProjectById: async (id: string) => ({ id, name: 'Test Project' }) };
  const mockUserRepo = { findUserById: async (id: string) => ({ id, email: 'a@b.com', notify_on_assign: true }) };
  const mockEmailService = { sendTicketAssignmentEmail: async () => {} };

  // Test 1: non-member rejection
  __setTestDependencies({
    ticketRepo: mockTicketRepo,
    memberRepo: { isProjectMember: async () => false },
    activityRepo: mockActivityRepo,
    projectRepo: mockProjectRepo,
    userRepo: mockUserRepo,
    emailService: mockEmailService,
  });

  let threw = false;
  try {
    await updateTicket('ticket-1', { assigned_to: 'user-2' }, 'user-1', 'manager');
  } catch (err: any) {
    threw = true;
    assert.strictEqual(err.message, 'User is not a member of the project');
    console.log('✓ rejects when assignee is not a project member');
  }
  if (!threw) throw new Error('Expected updateTicket to throw for non-member assignee');

  // Test 2: member allowed
  __setTestDependencies({ memberRepo: { isProjectMember: async () => true } });
  const updated = await updateTicket('ticket-1', { assigned_to: 'user-2' }, 'user-1', 'manager');
  assert.strictEqual(updated.assigned_to, 'user-2');
  console.log('✓ updates when assignee is a project member');
}
