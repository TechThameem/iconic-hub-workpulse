import React, { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import {
  Send,
  Image as ImageIcon,
  Users,
  Plus,
  ExternalLink,
  ArrowLeft,
  Trash2,
  UserMinus,
  ShieldAlert,
  UserPlus,
  Search,
} from 'lucide-react';

import GlassCard from '../../components/common/GlassCard';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';
import EmployeeDashboardBackground from '../../components/common/EmployeeDashboardBackground';

function ProtectedImage({ attachmentId, filename }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let url = null;

    api
      .get(`/chat/attachments/${attachmentId}`, {
        responseType: 'blob',
      })
      .then((res) => {
        url = URL.createObjectURL(res.data);
        setSrc(url);
      })
      .catch(() => { });

    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [attachmentId]);

  if (!src) {
    return (
      <div className="h-32 w-48 animate-pulse rounded-xl bg-[#E8FAF9]" />
    );
  }

  return (
    <a href={src} target="_blank" rel="noreferrer">
      <img
        src={src}
        alt={filename}
        className="mt-1.5 max-h-56 rounded-xl border border-[#20CFCB]/25 object-cover"
      />
    </a>
  );
}

export default function GroupChatPage() {
  const { user } = useAuth();
  const { addToast } = useToast();

  const isAdmin = user?.role === 'ADMIN';

  const [groups, setGroups] = useState([]);
  const [activeGroup, setActiveGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);

  const [membersOpen, setMembersOpen] = useState(false);
  const [addMembersOpen, setAddMembersOpen] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [sending, setSending] = useState(false);

  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');

  const [allUsers, setAllUsers] = useState([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState([]);
  const [memberSearch, setMemberSearch] = useState('');
  const [addingMembers, setAddingMembers] = useState(false);

  const [deletingGroup, setDeletingGroup] = useState(false);

  const messagesEndRef = useRef(null);
  const messageListRef = useRef(null);
  const messageInputRef = useRef(null);
  const stompClientRef = useRef(null);

  // =====================================================
  // MOBILE KEYBOARD / VIEWPORT HANDLING
  // =====================================================

  const [visibleViewportHeight, setVisibleViewportHeight] = useState(null);

  useEffect(() => {
    const updateViewportHeight = () => {
      const viewport = window.visualViewport;

      const height = viewport
        ? viewport.height
        : window.innerHeight;

      setVisibleViewportHeight(height);
    };

    updateViewportHeight();

    window.addEventListener('resize', updateViewportHeight);
    window.visualViewport?.addEventListener(
      'resize',
      updateViewportHeight
    );

    window.visualViewport?.addEventListener(
      'scroll',
      updateViewportHeight
    );

    return () => {
      window.removeEventListener('resize', updateViewportHeight);

      window.visualViewport?.removeEventListener(
        'resize',
        updateViewportHeight
      );

      window.visualViewport?.removeEventListener(
        'scroll',
        updateViewportHeight
      );
    };
  }, []);

  // Use the visible screen height when the mobile keyboard opens.
  const chatPanelStyle = {
    height: visibleViewportHeight
      ? `calc(${visibleViewportHeight}px - 9rem)`
      : 'calc(100dvh - 9rem)',
  };

  // Keep the latest message visible inside the chat scroll area.
  const scrollMessagesToBottom = () => {
    requestAnimationFrame(() => {
      if (messageListRef.current) {
        messageListRef.current.scrollTop =
          messageListRef.current.scrollHeight;
      }
    });
  };

  // =====================================================
  // LOAD GROUPS
  // =====================================================

  const loadGroups = async () => {
    try {
      const { data } = await api.get('/chat/groups');
      setGroups(data || []);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to load chat groups',
        'error'
      );
    }
  };

  // =====================================================
  // LOAD USERS FOR ADMIN
  // =====================================================

  const loadAllUsers = async () => {
    if (!isAdmin) return;

    try {
      const { data } = await api.get('/admin/users?size=100');
      setAllUsers(data.content || []);
    } catch {
      addToast('Could not load users', 'error');
    }
  };

  useEffect(() => {
    loadGroups();

    if (isAdmin) {
      loadAllUsers();
    }
  }, []);

  // =====================================================
  // LOAD MESSAGES AND MEMBERS
  // =====================================================

  useEffect(() => {
    if (!activeGroup) {
      setMessages([]);
      setMembers([]);
      return;
    }

    let cancelled = false;

    Promise.all([
      api.get(`/chat/groups/${activeGroup.id}/messages?size=50`),
      api.get(`/chat/groups/${activeGroup.id}/members`),
      api.post(`/chat/groups/${activeGroup.id}/read`),
    ])
      .then(([msgRes, memRes]) => {
        if (cancelled) return;

        setMessages([...(msgRes.data.content || [])].reverse());
        setMembers(memRes.data || []);

        setGroups((prev) =>
          prev.map((g) =>
            String(g.id) === String(activeGroup.id)
              ? { ...g, unreadCount: 0 }
              : g
          )
        );
      })
      .catch((err) => {
        if (!cancelled) {
          addToast(
            err.response?.data?.message || 'Could not load conversation',
            'error'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeGroup?.id]);

  // =====================================================
  // WEBSOCKET
  // =====================================================

  useEffect(() => {
    if (!activeGroup) return;

    const groupId = activeGroup.id;
    const token = localStorage.getItem('workpulse_token');
    const wsUrl = import.meta.env.VITE_WS_URL || '/ws';

    const client = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,

      onConnect: () => {
        client.subscribe(`/topic/groups/${groupId}`, (frame) => {
          const incoming = JSON.parse(frame.body);

          if (
            incoming.type === 'GROUP_DELETED' &&
            String(incoming.groupId) === String(groupId)
          ) {
            setActiveGroup((current) =>
              String(current?.id) === String(groupId) ? null : current
            );

            setMessages([]);
            setMembers([]);
            loadGroups();

            addToast('This group has been deleted', 'info');
            return;
          }

          if (incoming.id) {
            setMessages((prev) => {
              const existingIndex = prev.findIndex(
                (m) => String(m.id) === String(incoming.id)
              );

              if (existingIndex === -1) {
                return [...prev, incoming];
              }

              const updated = [...prev];
              updated[existingIndex] = incoming;
              return updated;
            });
          }
        });
      },
    });

    client.activate();
    stompClientRef.current = client;

    return () => {
      client.deactivate();
      stompClientRef.current = null;
    };
  }, [activeGroup?.id]);

  // =====================================================
  // AUTO SCROLL
  // =====================================================

  useEffect(() => {
    scrollMessagesToBottom();
  }, [messages]);

  // Keep messages positioned correctly when the keyboard opens.
  useEffect(() => {
    if (!activeGroup) return;

    scrollMessagesToBottom();
  }, [visibleViewportHeight, activeGroup?.id]);

  // =====================================================
  // SEND MESSAGE
  // =====================================================

  const handleSend = async (e) => {
    e.preventDefault();

    if (!activeGroup || (!text.trim() && !imageFile)) return;

    setSending(true);

    try {
      let data;

      if (imageFile) {
        const formData = new FormData();

        if (text.trim()) {
          formData.append('content', text.trim());
        }

        formData.append('image', imageFile);

        const response = await api.post(
          `/chat/groups/${activeGroup.id}/messages`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          }
        );

        data = response.data;
      } else {
        const response = await api.post(
          `/chat/groups/${activeGroup.id}/messages`,
          {
            content: text.trim(),
          }
        );

        data = response.data;
      }

      setMessages((prev) => {
        if (prev.some((m) => String(m.id) === String(data.id))) {
          return prev;
        }

        return [...prev, data];
      });

      setText('');
      setImageFile(null);

      // Keep the input ready for the next message.
      messageInputRef.current?.focus();
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to send message',
        'error'
      );
    } finally {
      setSending(false);
    }
  };

  // =====================================================
  // DELETE OWN MESSAGE
  // =====================================================

  const handleDeleteMessage = async (message) => {
    if (!activeGroup || message.deleted) return;

    if (!window.confirm('Delete this message?')) return;

    try {
      const { data } = await api.delete(
        `/chat/groups/${activeGroup.id}/messages/${message.id}`
      );

      setMessages((prev) =>
        prev.map((m) =>
          String(m.id) === String(data.id) ? data : m
        )
      );

      addToast('Message deleted', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not delete message',
        'error'
      );
    }
  };

  // =====================================================
  // ADD MEMBERS - ADMIN ONLY
  // =====================================================

  const openAddMembers = async () => {
    if (!isAdmin || !activeGroup || activeGroup.isDefault) return;

    setSelectedMemberIds([]);
    setMemberSearch('');
    setAddMembersOpen(true);

    await loadAllUsers();
  };

  const existingMemberIds = members.map((m) => String(m.userId));

  const availableUsers = allUsers.filter((u) => {
    const alreadyMember = existingMemberIds.includes(String(u.id));

    const matchesSearch =
      `${u.fullName || ''} ${u.email || ''} ${u.domain || ''}`
        .toLowerCase()
        .includes(memberSearch.toLowerCase());

    return !alreadyMember && matchesSearch;
  });

  const handleAddMembers = async () => {
    if (
      !isAdmin ||
      !activeGroup ||
      activeGroup.isDefault ||
      selectedMemberIds.length === 0
    ) {
      return;
    }

    setAddingMembers(true);

    try {
      await api.put(
        `/admin/chat/groups/${activeGroup.id}/members`,
        {
          addUserIds: selectedMemberIds,
          removeUserIds: [],
        }
      );

      const { data } = await api.get(
        `/chat/groups/${activeGroup.id}/members`
      );

      setMembers(data || []);
      setSelectedMemberIds([]);
      setAddMembersOpen(false);
      setMembersOpen(true);

      await loadGroups();

      addToast(
        `${selectedMemberIds.length} member(s) added successfully`,
        'success'
      );
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not add members',
        'error'
      );
    } finally {
      setAddingMembers(false);
    }
  };

  // =====================================================
  // REMOVE GROUP MEMBER - ADMIN ONLY
  // =====================================================

  const handleRemoveMember = async (member) => {
    if (!isAdmin || !activeGroup || activeGroup.isDefault) return;

    if (String(member.userId) === String(user?.id)) {
      addToast('You cannot remove yourself from this group', 'error');
      return;
    }

    if (!window.confirm(`Remove ${member.fullName} from this group?`)) {
      return;
    }

    try {
      await api.put(
        `/admin/chat/groups/${activeGroup.id}/members`,
        {
          addUserIds: [],
          removeUserIds: [member.userId],
        }
      );

      setMembers((prev) =>
        prev.filter(
          (m) => String(m.userId) !== String(member.userId)
        )
      );

      await loadGroups();

      addToast(`${member.fullName} removed from group`, 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not remove member',
        'error'
      );
    }
  };

  // =====================================================
  // DELETE GROUP - ADMIN ONLY
  // =====================================================

  const handleDeleteGroup = async () => {
    if (!isAdmin || !activeGroup || activeGroup.isDefault) return;

    if (
      !window.confirm(
        `Permanently delete "${activeGroup.name}" and all its messages? This cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingGroup(true);

    try {
      await api.delete(`/admin/chat/groups/${activeGroup.id}`);

      setActiveGroup(null);
      setMessages([]);
      setMembers([]);
      setMembersOpen(false);

      await loadGroups();

      addToast('Group deleted successfully', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not delete group',
        'error'
      );
    } finally {
      setDeletingGroup(false);
    }
  };

  // =====================================================
  // CREATE GROUP
  // =====================================================

  const handleCreateGroup = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post('/admin/chat/groups', {
        name: newGroupName,
        description: newGroupDesc,
        memberUserIds: selectedMemberIds,
      });

      setCreateGroupOpen(false);
      setNewGroupName('');
      setNewGroupDesc('');
      setSelectedMemberIds([]);

      await loadGroups();
      setActiveGroup(data);

      addToast('Group created successfully!', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not create group',
        'error'
      );
    }
  };

  // =====================================================
  // GROUP LIST VIEW
  // =====================================================

  if (!activeGroup) {
    return (
      <>
        <GlassCard
          className="flex flex-col overflow-hidden"
          style={chatPanelStyle}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[#20CFCB]/20 bg-white/70 p-4">
            <div>
              <h2 className="text-lg font-bold text-[#183438]">
                Channels
              </h2>
              <p className="text-xs text-[#718589]">
                Your conversations and groups
              </p>
            </div>

            {isAdmin && (
              <button
                onClick={() => setCreateGroupOpen(true)}
                className="btn-aqua px-3 py-2 text-xs"
              >
                <Plus className="h-4 w-4" />
                New Group
              </button>
            )}
          </div>

          <div className="min-h-0 flex-1 divide-y divide-[#20CFCB]/10 overflow-y-auto overscroll-contain">
            {groups.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                <Users className="h-10 w-10 text-[#20CFCB]" />
                <p className="text-sm font-semibold text-[#183438]">
                  No groups available
                </p>
                <p className="text-xs text-[#718589]">
                  You have not been added to any chat groups yet.
                </p>
              </div>
            ) : (
              groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setActiveGroup(g)}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-[#E8FAF9]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-lg font-bold text-[#63E6E2]">
                    {g.name?.charAt(0)?.toUpperCase() || 'G'}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#183438]">
                        {g.name}
                      </p>

                      {g.lastMessageAt && (
                        <span className="shrink-0 text-[10px] text-[#718589]">
                          {new Date(g.lastMessageAt).toLocaleTimeString(
                            [],
                            {
                              hour: '2-digit',
                              minute: '2-digit',
                            }
                          )}
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-[#718589]">
                        {g.lastMessage || 'No messages yet'}
                      </p>

                      {g.unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#20CFCB] px-1.5 text-[10px] font-bold text-[#123F46]">
                          {g.unreadCount}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-[10px] text-[#718589]">
                      {g.memberCount} members
                      {g.isDefault ? ' · Common group' : ''}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </GlassCard>

        <Modal
          open={createGroupOpen}
          onClose={() => setCreateGroupOpen(false)}
          title="Create Chat Group"
        >
          <form onSubmit={handleCreateGroup} className="space-y-3.5">
            <input
              type="text"
              required
              placeholder="Group Name"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="input-aqua"
            />

            <input
              type="text"
              placeholder="Description"
              value={newGroupDesc}
              onChange={(e) => setNewGroupDesc(e.target.value)}
              className="input-aqua"
            />

            <div>
              <p className="mb-1.5 text-xs font-semibold text-[#183438]">
                Add Members
              </p>

              <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-[#20CFCB]/20 p-2">
                {allUsers.map((u) => (
                  <label
                    key={u.id}
                    className="flex items-center gap-2 text-xs text-[#183438]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedMemberIds.includes(u.id)}
                      onChange={(e) => {
                        setSelectedMemberIds((prev) =>
                          e.target.checked
                            ? [...prev, u.id]
                            : prev.filter((id) => id !== u.id)
                        );
                      }}
                    />
                    <span>{u.fullName} ({u.domain || u.role})</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateGroupOpen(false)}
                className="btn-ghost-aqua"
              >
                Cancel
              </button>

              <button type="submit" className="btn-aqua">
                Create Group
              </button>
            </div>
          </form>
        </Modal>
      </>
    );
  }

  // =====================================================
  // ACTIVE CHAT VIEW
  // =====================================================

  return (
    <div
      className="min-h-0"
      style={chatPanelStyle}
    >
      <GlassCard className="relative isolate flex h-full min-h-0 flex-col overflow-hidden">
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">

          {/* CHAT HEADER */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#20CFCB]/20 bg-white/85 px-3 py-3 backdrop-blur-xl sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => {
                  setActiveGroup(null);
                  setMessages([]);
                  setMembers([]);
                }}
                className="rounded-xl p-2 text-[#123F46] transition hover:bg-[#E8FAF9]"
                title="Back to groups"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123F46] font-bold text-[#63E6E2]">
                {activeGroup.name?.charAt(0)?.toUpperCase() || 'G'}
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-[#183438] sm:text-base">
                  {activeGroup.name}
                </h3>

                <p className="text-[11px] text-[#718589]">
                  {members.length} member(s)
                  {activeGroup.isDefault ? ' · Common group' : ''}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                onClick={() => setMembersOpen(true)}
                className="btn-ghost-aqua px-2.5 py-2 text-xs sm:px-3"
              >
                <Users className="h-4 w-4 text-[#20CFCB]" />
                <span className="hidden sm:inline">Members</span>
              </button>

              {isAdmin && !activeGroup.isDefault && (
                <button
                  onClick={handleDeleteGroup}
                  disabled={deletingGroup}
                  title="Delete group"
                  className="rounded-xl p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* MESSAGES */}
          <div className="chat-message-area relative isolate min-h-0 flex-1 overflow-hidden">
            <EmployeeDashboardBackground />

            <div
              ref={messageListRef}
              className="relative z-10 h-full space-y-3 overflow-y-auto overscroll-contain p-3 touch-pan-y sm:p-5"
              style={{
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {messages.length === 0 && (
                <div className="flex h-full items-center justify-center">
                  <p className="rounded-xl bg-white/80 px-4 py-3 text-xs text-[#718589]">
                    No messages yet. Start the conversation!
                  </p>
                </div>
              )}

              {messages.map((m) => {
                const mine = String(m.senderId) === String(user?.id);

                return (
                  <div
                    key={m.id}
                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-sm sm:max-w-[78%] sm:px-4 ${mine
                          ? 'bg-[#123F46] text-white'
                          : 'border border-[#20CFCB]/25 bg-white text-[#183438]'
                        }`}
                    >
                      {!mine && (
                        <p className="mb-1 text-[11px] font-bold text-[#20CFCB]">
                          {m.senderName}
                        </p>
                      )}

                      {m.deleted ? (
                        <p
                          className={`flex items-center gap-1.5 text-xs italic ${mine ? 'text-white/65' : 'text-[#718589]'
                            }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          This message was deleted
                        </p>
                      ) : (
                        <>
                          {m.content && (
                            <p className="whitespace-pre-wrap break-words text-sm">
                              {m.content}
                            </p>
                          )}

                          {m.attachments?.map((att) => (
                            <ProtectedImage
                              key={att.id}
                              attachmentId={att.id}
                              filename={att.originalFilename}
                            />
                          ))}
                        </>
                      )}

                      <div className="mt-1 flex items-center justify-end gap-2">
                        <p
                          className={`text-[10px] ${mine ? 'text-white/60' : 'text-[#718589]'
                            }`}
                        >
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>

                        {mine && !m.deleted && (
                          <button
                            onClick={() => handleDeleteMessage(m)}
                            title="Delete your message"
                            className="rounded-md p-1 text-white/65 transition hover:bg-white/15 hover:text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* MESSAGE INPUT */}
          <form
            onSubmit={handleSend}
            className="relative z-20 flex shrink-0 items-center gap-2 border-t border-[#20CFCB]/20 bg-white/95 p-3 backdrop-blur-xl sm:p-3.5"
            style={{
              paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
            }}
          >
            <label
              className="shrink-0 cursor-pointer rounded-xl border border-[#20CFCB]/30 p-2.5 text-[#123F46] transition hover:bg-[#E8FAF9]"
              title="Attach photo"
            >
              <ImageIcon className="h-4 w-4 text-[#20CFCB]" />

              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) =>
                  setImageFile(e.target.files?.[0] || null)
                }
                className="hidden"
              />
            </label>

            <div className="min-w-0 flex-1">
              {imageFile && (
                <div className="mb-1 flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-medium text-[#20CFCB]">
                    Attached: {imageFile.name}
                  </p>

                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="shrink-0 text-xs text-red-500"
                  >
                    Remove
                  </button>
                </div>
              )}

              <input
                ref={messageInputRef}
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onFocus={scrollMessagesToBottom}
                placeholder="Type a message..."
                autoComplete="off"
                enterKeyHint="send"
                className="input-aqua chat-message-input w-full"
              />
            </div>

            <button
              type="submit"
              disabled={sending || (!text.trim() && !imageFile)}
              className="btn-aqua shrink-0 px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </GlassCard>

      {/* =====================================================
          GROUP MEMBERS MODAL
      ===================================================== */}

      <Modal
        open={membersOpen}
        onClose={() => setMembersOpen(false)}
        title={`${activeGroup.name} Members`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-xs text-[#718589]">
            {members.length} member(s) in this group
          </p>

          {isAdmin && !activeGroup.isDefault && (
            <button
              onClick={openAddMembers}
              className="btn-aqua px-3 py-2 text-xs"
            >
              <UserPlus className="h-4 w-4" />
              Add Members
            </button>
          )}
        </div>

        <div className="max-h-80 space-y-2.5 overflow-y-auto">
          {members.map((m) => {
            const canRemove =
              isAdmin &&
              !activeGroup.isDefault &&
              String(m.userId) !== String(user?.id);

            return (
              <div
                key={m.userId}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#20CFCB]/20 bg-[#F5FBFB] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${m.online ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                  />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#183438]">
                      {m.fullName}
                    </p>

                    <p className="text-[11px] text-[#718589]">
                      {m.groupRole}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {m.linkedinUrl ? (
                    <a
                      href={m.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#20CFCB] hover:text-[#123F46]"
                    >
                      LinkedIn
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-[#718589]">
                      No LinkedIn
                    </span>
                  )}

                  {canRemove && (
                    <button
                      onClick={() => handleRemoveMember(m)}
                      title="Remove member"
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {activeGroup.isDefault && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-[#E8FAF9] p-2.5 text-xs text-[#123F46]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Members of the ICONIC HUB common group cannot be added or removed here.
          </p>
        )}
      </Modal>

      {/* =====================================================
          ADD MEMBERS MODAL
      ===================================================== */}

      <Modal
        open={addMembersOpen}
        onClose={() => {
          setAddMembersOpen(false);
          setSelectedMemberIds([]);
          setMemberSearch('');
        }}
        title={`Add Members to ${activeGroup.name}`}
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718589]" />

            <input
              type="text"
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              placeholder="Search users..."
              className="input-aqua pl-9"
            />
          </div>

          <p className="text-xs text-[#718589]">
            Select users you want to add to this group.
          </p>

          <div className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-[#20CFCB]/20 p-2">
            {availableUsers.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto mb-2 h-8 w-8 text-[#20CFCB]" />
                <p className="text-sm font-semibold text-[#183438]">
                  No available users
                </p>
                <p className="mt-1 text-xs text-[#718589]">
                  Everyone matching your search is already in this group.
                </p>
              </div>
            ) : (
              availableUsers.map((u) => {
                const checked = selectedMemberIds.some(
                  (id) => String(id) === String(u.id)
                );

                return (
                  <label
                    key={u.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition hover:bg-[#E8FAF9]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setSelectedMemberIds((prev) =>
                          e.target.checked
                            ? [...prev, u.id]
                            : prev.filter(
                              (id) => String(id) !== String(u.id)
                            )
                        );
                      }}
                      className="h-4 w-4 accent-[#20CFCB]"
                    />

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-sm font-bold text-[#63E6E2]">
                      {u.fullName?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#183438]">
                        {u.fullName}
                      </p>
                      <p className="truncate text-[11px] text-[#718589]">
                        {u.email || u.domain || u.role}
                      </p>
                    </div>
                  </label>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#20CFCB]/15 pt-3">
            <p className="text-xs font-semibold text-[#123F46]">
              {selectedMemberIds.length} selected
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setAddMembersOpen(false);
                  setSelectedMemberIds([]);
                  setMemberSearch('');
                }}
                className="btn-ghost-aqua"
                disabled={addingMembers}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleAddMembers}
                disabled={
                  addingMembers || selectedMemberIds.length === 0
                }
                className="btn-aqua disabled:cursor-not-allowed disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
                {addingMembers ? 'Adding...' : 'Add to Group'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}