import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import env from "./env";

export const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

/**
 * @param {string|number} channelSlugOrId the currently selected Channel (slug or ID for backward compatibility)
 * See ADR-012 for slug-based routing strategy
 */
export const useStore = props => {
  const [channels, setChannels] = useState([]);
  const [messages, setMessages] = useState([]);
  const [users] = useState(new Map());
  const [newMessage, handleNewMessage] = useState(null);
  const [newChannel, handleNewChannel] = useState(null);
  const [newOrUpdatedUser, handleNewOrUpdatedUser] = useState(null);
  const [deletedChannel, handleDeletedChannel] = useState(null);
  const [deletedMessage, handleDeletedMessage] = useState(null);
  const [currentChannelId, setCurrentChannelId] = useState(null);

  // Load initial data and set up listeners
  useEffect(() => {
    // Get Channels
    fetchChannels(setChannels);

    // See ADR-007 for real-time subscription strategy - all UI updates via Supabase subscriptions
    // See ADR-003 for no optimistic updates - wait for real-time response
    // Listen for new and deleted messages
    const messageListener = supabase
      .channel("public:messages")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, payload =>
        handleNewMessage(payload.new)
      )
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "messages" }, payload =>
        handleDeletedMessage(payload.old)
      )
      .subscribe();

    // Listen for changes to our users
    const userListener = supabase
      .channel("public:users")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, payload =>
        handleNewOrUpdatedUser(payload.new)
      )
      .subscribe();

    // Listen for new and deleted channels
    const channelListener = supabase
      .channel("public:channels")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "channels" }, payload =>
        handleNewChannel(payload.new)
      )
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "channels" }, payload =>
        handleDeletedChannel(payload.old)
      )
      .subscribe();

    // See ADR-007 for real-time subscription strategy - proper cleanup prevents memory leaks
    // Cleanup on unmount
    return () => {
      try {
        messageListener?.unsubscribe();
        userListener?.unsubscribe();
        channelListener?.unsubscribe();
      } catch (error) {
        console.warn("Error during subscription cleanup:", error);
      }
    };
  }, []);

  // Update when the route changes
  // See ADR-012 for slug-based routing - resolve slug to ID for message fetching
  useEffect(() => {
    const resolveChannelAndFetchMessages = async () => {
      if (!props?.channelSlugOrId) {
        setCurrentChannelId(null);
        setMessages([]);
        return;
      }

      // Try to find channel by slug first, then by ID
      const { data: channelData } = await supabase
        .from("channels")
        .select("id")
        .or(`slug.eq.${props.channelSlugOrId},id.eq.${parseInt(props.channelSlugOrId, 10) || 0}`)
        .single();

      if (channelData?.id) {
        setCurrentChannelId(channelData.id);
        fetchMessages(channelData.id, messages => {
          messages.forEach(x => users.set(x.user_id, x.author));
          setMessages(messages);
        });
      } else {
        setCurrentChannelId(null);
        setMessages([]);
      }
    };

    resolveChannelAndFetchMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.channelSlugOrId]);

  // See ADR-003 for no optimistic updates - wait for real-time response from Supabase
  // New message received from Postgres
  useEffect(() => {
    if (newMessage && newMessage.channel_id === currentChannelId) {
      const handleAsync = async () => {
        let authorId = newMessage.user_id;
        if (!users.get(authorId)) await fetchUser(authorId, user => handleNewOrUpdatedUser(user));
        setMessages(messages.concat(newMessage));
      };
      handleAsync();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newMessage, currentChannelId]);

  // Deleted message received from postgres
  useEffect(() => {
    if (deletedMessage) setMessages(messages.filter(message => message.id !== deletedMessage.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deletedMessage]);

  // New channel received from Postgres
  useEffect(() => {
    if (newChannel) setChannels(channels.concat(newChannel));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newChannel]);

  // Deleted channel received from postgres
  useEffect(() => {
    if (deletedChannel) setChannels(channels.filter(channel => channel.id !== deletedChannel.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deletedChannel]);

  // New or updated user received from Postgres
  useEffect(() => {
    if (newOrUpdatedUser) users.set(newOrUpdatedUser.id, newOrUpdatedUser);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newOrUpdatedUser]);

  return {
    // We can export computed values here to map the authors to each message
    messages: messages.map(x => ({ ...x, author: users.get(x.user_id) })),
    channels: channels !== null ? channels.sort((a, b) => a.slug.localeCompare(b.slug)) : [],
    users,
  };
};

/**
 * Fetch all channels
 * @param {function} setState Optionally pass in a hook or callback to set the state
 * See ADR-008 & ADR-009 for RLS enforcement - workspace filtering handled automatically
 */
export const fetchChannels = async setState => {
  try {
    let { data } = await supabase.from("channels").select("*");
    if (setState) setState(data);
    return data;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Fetch a single user
 * @param {number} userId
 * @param {function} setState Optionally pass in a hook or callback to set the state
 */
export const fetchUser = async (userId, setState) => {
  try {
    let { data } = await supabase.from("users").select(`*`).eq("id", userId);
    let user = data[0];
    if (setState) setState(user);
    return user;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Fetch all messages and their authors
 * @param {number} channelId
 * @param {function} setState Optionally pass in a hook or callback to set the state
 * See ADR-008 & ADR-009 for RLS enforcement - workspace filtering handled automatically
 */
export const fetchMessages = async (channelId, setState) => {
  try {
    let { data } = await supabase
      .from("messages")
      .select(`*, author:user_id(*)`)
      .eq("channel_id", channelId)
      .order("inserted_at", { ascending: true });
    if (setState) setState(data);
    return data;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Insert a new channel into the DB
 * @param {string} slug The channel name
 * @param {number} user_id The channel creator
 */
export const addChannel = async (slug, user_id) => {
  try {
    let { data } = await supabase
      .from("channels")
      .insert([{ slug, created_by: user_id }])
      .select();
    return data;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Insert a new message into the DB
 * @param {string} message The message text
 * @param {number} channel_id
 * @param {number} user_id The author
 */
export const addMessage = async (message, channel_id, user_id) => {
  try {
    let { data } = await supabase.from("messages").insert([{ message, channel_id, user_id }]).select();
    return data;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Delete a channel from the DB
 * @param {number} channel_id
 * See ADR-008 for role-based permissions - RLS policies enforce Channel #1 protection
 * See ADR-009 for workspace context in JWT - workspace isolation enforced by RLS
 */
export const deleteChannel = async channel_id => {
  try {
    let { data } = await supabase.from("channels").delete().match({ id: channel_id });
    return data;
  } catch (error) {
    console.log("error", error);
  }
};

/**
 * Delete a message from the DB
 * @param {number} message_id
 * See ADR-008 for role-based permissions - RLS policies enforce ownership/admin checks
 * See ADR-009 for workspace context in JWT - workspace isolation enforced by RLS
 */
export const deleteMessage = async message_id => {
  try {
    let { data } = await supabase.from("messages").delete().match({ id: message_id });
    return data;
  } catch (error) {
    console.log("error", error);
  }
};
