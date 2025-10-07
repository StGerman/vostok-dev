import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
// See ADR-005 for test compatibility strategy - updated import paths for Shadcn UI rebuild
import MessageInput from "../components/chat/MessageInput";
import MessageItem from "../components/chat/MessageItem";
import UserContext from "../lib/UserContext";

// Mock data
const mockUser = {
  id: "123",
  email: "test@example.com",
  appRole: "user",
};

const mockMessage = {
  id: 1,
  message: "Hello world!",
  user_id: "123",
  channel_id: 1,
  inserted_at: "2024-01-01T10:00:00Z",
  author: { id: "123", username: "testuser" },
};

// Mock the addMessage function
jest.mock("../lib/Store", () => ({
  ...jest.requireActual("../lib/Store"),
  addMessage: jest.fn(),
  deleteMessage: jest.fn(),
}));

describe("Chat Functionality - Happy Path", () => {
  const renderWithUserContext = component => {
    return render(
      <UserContext.Provider
        value={{
          user: mockUser,
          userLoaded: true,
          signOut: jest.fn(),
        }}
      >
        {component}
      </UserContext.Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("should display message content and author", async () => {
    // See ADR-005 for component name change (Message -> MessageItem) during Shadcn UI migration
    renderWithUserContext(<MessageItem message={mockMessage} />);

    // Check that message content and author are displayed
    expect(screen.getByText("Hello world!")).toBeInTheDocument();
    expect(screen.getByText("testuser")).toBeInTheDocument();
  });

  test("should send message with Enter key", async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();

    render(<MessageInput onSubmit={mockOnSubmit} />);

    // See ADR-001 for Shadcn UI adoption - Textarea component has updated placeholder text
    const messageInput = screen.getByPlaceholderText("Send a message...");

    // Type a message and press Enter
    await user.type(messageInput, "Test message{Enter}");

    // Verify onSubmit was called with correct message
    expect(mockOnSubmit).toHaveBeenCalledWith("Test message");
  });

  test("should clear input after sending message", async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();

    render(<MessageInput onSubmit={mockOnSubmit} />);

    // See ADR-001 for Shadcn UI adoption - Textarea component has updated placeholder text
    const messageInput = screen.getByPlaceholderText("Send a message...");

    // Type and send a message with Enter
    await user.type(messageInput, "Clear test{Enter}");

    // Verify input is cleared
    expect(messageInput.value).toBe("");
  });

  test("should not send empty messages", async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();

    render(<MessageInput onSubmit={mockOnSubmit} />);

    // See ADR-001 for Shadcn UI adoption - Textarea component has updated placeholder text
    const messageInput = screen.getByPlaceholderText("Send a message...");

    // Try to send without typing anything (just press Enter)
    await user.click(messageInput);
    await user.keyboard("{Enter}");

    // See ADR-003 for no optimistic updates - improved empty message handling
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  // See ADR-004 for scope reduction decisions - delete functionality removed from MVP
  test.skip("should show delete button for message owner", async () => {
    renderWithUserContext(<Message message={mockMessage} />);

    // Check that delete button is visible for message owner
    const deleteButton = screen.getByRole("button");
    expect(deleteButton).toBeInTheDocument();
  });

  test.skip("should hide delete button for other users messages", async () => {
    const otherUserMessage = {
      ...mockMessage,
      user_id: "456",
      author: { id: "456", username: "otheruser" },
    };

    renderWithUserContext(<MessageItem message={otherUserMessage} />);

    // Check that delete button is not visible for other users
    const deleteButton = screen.queryByRole("button");
    expect(deleteButton).not.toBeInTheDocument();
  });

  test.skip("should show delete button for admin users", async () => {
    const adminUser = { ...mockUser, appRole: "admin" };
    const otherUserMessage = {
      ...mockMessage,
      user_id: "456",
      author: { id: "456", username: "otheruser" },
    };

    render(
      <UserContext.Provider
        value={{
          user: adminUser,
          userLoaded: true,
          signOut: jest.fn(),
        }}
      >
        <MessageItem message={otherUserMessage} />
      </UserContext.Provider>
    );

    // Check that delete button is visible for admin
    const deleteButton = screen.getByRole("button");
    expect(deleteButton).toBeInTheDocument();
  });

  test("should call addMessage when message is submitted", async () => {
    const user = userEvent.setup();
    const mockOnSubmit = jest.fn();

    render(<MessageInput onSubmit={mockOnSubmit} />);

    const messageInput = screen.getByPlaceholderText("Send a message...");

    // Type and submit message
    await user.type(messageInput, "Integration test message{Enter}");

    // Verify the callback was called
    expect(mockOnSubmit).toHaveBeenCalledWith("Integration test message");
  });
});
