import React, { useEffect, useImperativeHandle, useState } from 'react';
import { HOTMAIL_INITIAL_EMAILS } from '../../data/hotmailData';
import { HotmailMessage, RetroNavigationState } from '../../types/retro';
import { calculateHotmailStorage } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface Hotmail1999ModuleProps {
  isActive: boolean;
  onNavChange: (state: RetroNavigationState) => void;
}

type HotmailTab = 'inbox' | 'compose' | 'sent' | 'trash';

export const Hotmail1999Module = React.forwardRef<RetroModuleHandle, Hotmail1999ModuleProps>(
  ({ isActive, onNavChange }, ref) => {
    const [messages, setMessages] = useState<HotmailMessage[]>(() => {
      try {
        const saved = localStorage.getItem('retroweb_hotmail_emails');
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
      return HOTMAIL_INITIAL_EMAILS;
    });

    const [activeTab, setActiveTab] = useState<HotmailTab>('inbox');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeBody, setComposeBody] = useState('');
    const [statusNotice, setStatusNotice] = useState<string | null>(null);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_hotmail_emails', JSON.stringify(messages));
      } catch {
        // ignore
      }
    }, [messages]);

    const goBack = () => {
      if (selectedId) {
        setSelectedId(null);
      } else if (activeTab !== 'inbox') {
        setActiveTab('inbox');
      }
    };

    const goHome = () => {
      setSelectedId(null);
      setActiveTab('inbox');
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (isActive) {
        const tabPaths: Record<HotmailTab, string> = {
          inbox: 'http://lw1fd.hotmail.msn.com/cgi-bin/HoTMaiL?folder=inbox',
          compose: 'http://lw1fd.hotmail.msn.com/cgi-bin/compose',
          sent: 'http://lw1fd.hotmail.msn.com/cgi-bin/HoTMaiL?folder=sent',
          trash: 'http://lw1fd.hotmail.msn.com/cgi-bin/HoTMaiL?folder=trash',
        };
        onNavChange({
          url: selectedId ? `${tabPaths[activeTab]}&msg=${selectedId}` : tabPaths[activeTab],
          waybackUrl: 'https://web.archive.org/web/19991128/http://www.hotmail.com/',
          canGoBack: Boolean(selectedId) || activeTab !== 'inbox',
        });
      }
    }, [isActive, activeTab, selectedId, onNavChange]);

    const storage = calculateHotmailStorage(messages, 2);
    const folderMessages = messages.filter((m) => m.folder === activeTab);
    const selectedEmail = messages.find((m) => m.id === selectedId) || null;
    const unreadInboxCount = messages.filter((m) => m.folder === 'inbox' && !m.read).length;

    const handleOpenMessage = (msg: HotmailMessage) => {
      setSelectedId(msg.id);
      if (!msg.read) {
        setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m)));
      }
    };

    const handleMoveToTrash = (id: string) => {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, folder: 'trash' } : m)));
      if (selectedId === id) setSelectedId(null);
      setStatusNotice('Message déplacé dans la Corbeille.');
    };

    const handleRestoreFromTrash = (id: string) => {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, folder: 'inbox' } : m)));
      if (selectedId === id) setSelectedId(null);
      setStatusNotice('Message restauré dans la Boîte de réception.');
    };

    const handleEmptyTrash = () => {
      setMessages((prev) => prev.filter((m) => m.folder !== 'trash'));
      setSelectedId(null);
      setStatusNotice('Corbeille vidée ! Espace de stockage libéré.');
    };

    const handleReply = (msg: HotmailMessage) => {
      setComposeTo(msg.fromEmail);
      setComposeSubject(msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`);
      setComposeBody(`\n\n----- Message d'origine -----\nDe : ${msg.from} <${msg.fromEmail}>\n${msg.body}`);
      setSelectedId(null);
      setActiveTab('compose');
    };

    const handleSendCompose = (e: React.FormEvent) => {
      e.preventDefault();
      if (!composeTo.trim() || !composeSubject.trim()) return;
      const newMail: HotmailMessage = {
        id: `sent-${Date.now()}`,
        folder: 'sent',
        from: 'Moi (internaute99)',
        fromEmail: 'internaute99@hotmail.com',
        to: composeTo.trim(),
        subject: composeSubject.trim(),
        date: 'Aujourd’hui',
        sizeKb: Math.max(12, Math.round(composeBody.length / 4)),
        read: true,
        body: composeBody.trim() || '(Message vide)',
      };
      setMessages((prev) => [newMail, ...prev]);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setActiveTab('sent');
      setStatusNotice(`E-mail envoyé à ${newMail.to} et enregistré dans « Envoyés » !`);
    };

    return (
      <div className="min-h-[calc(100vh-150px)] bg-[#E6ECF2] px-[6px] py-[10px] font-retro-sans text-[#000000] dark:bg-slate-900 sm:px-[14px]">
        <div className="mx-auto max-w-[980px] border-2 border-[#003366] bg-[#FFFFFF]">
          {/* Bannière MSN Hotmail 1999 bleu marine #003366 */}
          <div className="flex flex-wrap items-center justify-between gap-[8px] bg-[#003366] px-[12px] py-[10px] text-white">
            <div className="flex items-center gap-[10px]">
              <div className="border border-[#FFCC00] bg-[#FFFFCC] px-[8px] py-[2px] font-retro-serif text-[20px] font-bold text-[#003366]">
                MSN <span className="text-[#CC0000]">Hotmail</span>
              </div>
              <div className="text-[12px] text-[#CCE0FF]">
                <div>internaute99@hotmail.com</div>
                <div className="text-[11px] text-[#FFCC00]">Messagerie Web gratuite — Édition 1999</div>
              </div>
            </div>

            {/* Barre d'occupation 2 Mo */}
            <div className="min-w-[210px] border border-[#336699] bg-[#002244] p-[6px] text-[11px]">
              <div className="mb-[3px] flex justify-between gap-[8px] font-bold text-[#FFFF99]">
                <span>Espace disque :</span>
                <span className="tabular-nums">{storage.label}</span>
              </div>
              <div className="h-[10px] w-full border border-[#6699CC] bg-[#FFFFFF]">
                <div
                  className="h-full"
                  style={{
                    width: `${storage.percent}%`,
                    backgroundColor: storage.isAlmostFull ? '#CC0000' : '#FFCC00',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Onglets rétro Hotmail 1999 */}
          <nav
            aria-label="Onglets Hotmail 1999"
            className="flex flex-wrap gap-[3px] border-b-2 border-[#003366] bg-[#336699] px-[8px] pt-[6px]"
          >
            {(
              [
                { id: 'inbox', label: `Boîte de réception (${unreadInboxCount})` },
                { id: 'compose', label: 'Nouveau message' },
                { id: 'sent', label: `Envoyés (${messages.filter((m) => m.folder === 'sent').length})` },
                { id: 'trash', label: `Corbeille (${messages.filter((m) => m.folder === 'trash').length})` },
              ] as { id: HotmailTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSelectedId(null);
                    setStatusNotice(null);
                  }}
                  className={`min-h-[40px] cursor-pointer border-t border-r border-l border-[#003366] px-[12px] py-[6px] text-[13px] font-bold ${
                    active ? 'bg-[#FFFFCC] text-[#003366]' : 'bg-[#6699CC] text-white hover:bg-[#5588BB]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Notification d'état */}
          {statusNotice && (
            <div
              role="status"
              className="border-b border-[#CCCC66] bg-[#FFFFCC] px-[12px] py-[6px] text-[13px] font-bold text-[#003366]"
            >
              ✓ {statusNotice}
            </div>
          )}

          {/* Contenu selon onglet */}
          <div className="p-[10px] sm:p-[14px]">
            {activeTab === 'compose' ? (
              <form onSubmit={handleSendCompose} className="space-y-[10px] border border-[#99B3CC] bg-[#FFFFEE] p-[12px]">
                <h2 className="font-retro-verdana text-[15px] font-bold text-[#003366]">
                  Composer un nouveau message Hotmail
                </h2>
                <div>
                  <label htmlFor="hm-to" className="mb-[3px] block text-[13px] font-bold text-[#003366]">
                    À (destinataire) :
                  </label>
                  <input
                    id="hm-to"
                    type="text"
                    required
                    value={composeTo}
                    onChange={(e) => setComposeTo(e.target.value)}
                    placeholder="ex. julien.neo@club-internet.fr"
                    className="win98-inset w-full bg-white px-[8px] py-[7px] text-[14px]"
                  />
                </div>
                <div>
                  <label htmlFor="hm-subj" className="mb-[3px] block text-[13px] font-bold text-[#003366]">
                    Objet :
                  </label>
                  <input
                    id="hm-subj"
                    type="text"
                    required
                    value={composeSubject}
                    onChange={(e) => setComposeSubject(e.target.value)}
                    placeholder="ex. Salut ! Tu vas bien ?"
                    className="win98-inset w-full bg-white px-[8px] py-[7px] text-[14px]"
                  />
                </div>
                <div>
                  <label htmlFor="hm-body" className="mb-[3px] block text-[13px] font-bold text-[#003366]">
                    Message :
                  </label>
                  <textarea
                    id="hm-body"
                    rows={7}
                    value={composeBody}
                    onChange={(e) => setComposeBody(e.target.value)}
                    placeholder="Écrivez votre courrier électronique ici..."
                    className="win98-inset w-full bg-white p-[8px] text-[14px]"
                  />
                </div>
                <div className="flex flex-wrap gap-[8px]">
                  <button type="submit" className="win98-btn min-h-[44px] px-[16px] py-[8px] text-[13px] font-bold text-[#003366]">
                    Envoyer le message
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('inbox')}
                    className="win98-btn min-h-[44px] px-[14px] py-[8px] text-[13px]"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            ) : selectedEmail ? (
              /* Lecture d'un e-mail complet */
              <article className="border border-[#003366] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-[6px] border-b border-[#003366] bg-[#FFFFCC] p-[8px]">
                  <div className="flex flex-wrap gap-[6px]">
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className="win98-btn min-h-[40px] px-[10px] text-[12.5px] font-bold"
                    >
                      ◀ Retour à la liste
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReply(selectedEmail)}
                      className="win98-btn min-h-[40px] px-[10px] text-[12.5px] font-bold text-[#003366]"
                    >
                      ↩ Répondre
                    </button>
                    {selectedEmail.folder !== 'trash' ? (
                      <button
                        type="button"
                        onClick={() => handleMoveToTrash(selectedEmail.id)}
                        className="win98-btn min-h-[40px] px-[10px] text-[12.5px] text-[#990000]"
                      >
                        🗑 Supprimer
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRestoreFromTrash(selectedEmail.id)}
                        className="win98-btn min-h-[40px] px-[10px] text-[12.5px] font-bold text-[#006600]"
                      >
                        ♻ Restaurer
                      </button>
                    )}
                  </div>
                  <span className="font-retro-mono text-[11px] text-[#555555]">{selectedEmail.sizeKb} Ko</span>
                </div>

                <div className="space-y-[4px] border-b border-[#CCCCCC] bg-[#F5F8FC] p-[10px] text-[13px]">
                  <div>
                    <strong>De :</strong> {selectedEmail.from} &lt;{selectedEmail.fromEmail}&gt;
                  </div>
                  <div>
                    <strong>À :</strong> {selectedEmail.to}
                  </div>
                  <div>
                    <strong>Date :</strong> {selectedEmail.date}
                  </div>
                  <div>
                    <strong>Objet :</strong> <span className="font-bold text-[#003366]">{selectedEmail.subject}</span>
                  </div>
                  {selectedEmail.hasAttachment && (
                    <div className="mt-[4px] inline-block border border-[#CC9900] bg-[#FFFFCC] px-[8px] py-[3px] text-[12px] font-bold">
                      📎 Pièce jointe : {selectedEmail.hasAttachment}
                    </div>
                  )}
                </div>

                <div className="whitespace-pre-line p-[14px] font-retro-mono text-[13.5px] leading-relaxed text-[#111111]">
                  {selectedEmail.body}
                </div>
              </article>
            ) : (
              /* Liste des e-mails du dossier actif */
              <div>
                {activeTab === 'trash' && folderMessages.length > 0 && (
                  <div className="mb-[8px] flex justify-end">
                    <button
                      type="button"
                      onClick={handleEmptyTrash}
                      className="win98-btn min-h-[40px] px-[12px] text-[12.5px] font-bold text-[#990000]"
                    >
                      🗑 Vider la corbeille définitivement
                    </button>
                  </div>
                )}

                {folderMessages.length === 0 ? (
                  <div className="border border-[#CCCCCC] bg-[#FFFFEE] p-[18px] text-center text-[14px] text-[#444444]">
                    Aucun message dans ce dossier.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-[#003366]">
                    <table className="w-full border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="bg-[#336699] text-white">
                          <th className="border-r border-[#003366] px-[8px] py-[6px]">Expéditeur</th>
                          <th className="border-r border-[#003366] px-[8px] py-[6px]">Objet</th>
                          <th className="hidden border-r border-[#003366] px-[8px] py-[6px] sm:table-cell">Date</th>
                          <th className="hidden border-r border-[#003366] px-[8px] py-[6px] md:table-cell">Taille</th>
                          <th className="px-[8px] py-[6px]">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {folderMessages.map((msg, idx) => (
                          <tr
                            key={msg.id}
                            className={`border-t border-[#CCCCCC] ${
                              idx % 2 === 0 ? 'bg-[#FFFFFF]' : 'bg-[#FFFFF0]'
                            } ${!msg.read ? 'font-bold' : ''}`}
                          >
                            <td className="border-r border-[#DDDDDD] px-[8px] py-[8px] text-[#003366]">
                              {!msg.read && <span className="mr-[4px] text-[#CC0000]">●</span>}
                              {msg.from}
                            </td>
                            <td className="border-r border-[#DDDDDD] px-[8px] py-[8px]">
                              <button
                                type="button"
                                onClick={() => handleOpenMessage(msg)}
                                className="retro-link text-left"
                              >
                                {msg.hasAttachment ? '📎 ' : ''}
                                {msg.subject}
                              </button>
                            </td>
                            <td className="hidden border-r border-[#DDDDDD] px-[8px] py-[8px] whitespace-nowrap text-[#444444] sm:table-cell">
                              {msg.date}
                            </td>
                            <td className="hidden border-r border-[#DDDDDD] px-[8px] py-[8px] whitespace-nowrap font-retro-mono text-[12px] text-[#444444] md:table-cell">
                              {msg.sizeKb} Ko
                            </td>
                            <td className="px-[6px] py-[6px]">
                              {activeTab !== 'trash' ? (
                                <button
                                  type="button"
                                  onClick={() => handleMoveToTrash(msg.id)}
                                  aria-label={`Supprimer ${msg.subject}`}
                                  className="win98-btn min-h-[36px] px-[8px] text-[11.5px] text-[#990000]"
                                >
                                  Suppr.
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRestoreFromTrash(msg.id)}
                                  aria-label={`Restaurer ${msg.subject}`}
                                  className="win98-btn min-h-[36px] px-[8px] text-[11.5px] text-[#006600]"
                                >
                                  Restaurer
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

Hotmail1999Module.displayName = 'Hotmail1999Module';
