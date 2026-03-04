import React from 'react';
import { Shield, Info, AlertCircle, BookOpen, Clock, Users, Key, Package, Zap, Phone, FileText } from 'lucide-react';

export const ManualPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="bg-ops-critical/10 border border-ops-critical/20 rounded-lg p-4 flex items-center justify-center gap-3">
        <AlertCircle className="text-ops-critical" size={24} />
        <span className="text-ops-critical font-bold uppercase tracking-widest">Restricted - Official Use Only</span>
      </div>

      <div className="glass-panel p-10 space-y-12">
        <section>
          <h2 className="text-3xl font-bold mb-8 border-b border-ops-border pb-4 flex items-center gap-3">
            <Shield className="text-ops-accent" size={32} />
            DUTIES OF OPS ROOM PERSONNEL
          </h2>
          
          <div className="space-y-6 text-gray-300 leading-relaxed">
            <p className="font-medium text-white">4. In order to carry out the functions entailed by the OPS ROOM arrangement, the following are the duties specified for the OPS ROOM operatives:-</p>
            
            <div className="grid gap-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-ops-accent/20 flex items-center justify-center text-ops-accent font-bold shrink-0">a</div>
                <div className="space-y-4">
                  <p className="text-white font-medium">Logging of reports of all relevant events and developments.</p>
                  <p>A diary or register of all events and activities of significance to the organisation and also to the OPS ROOM duties are maintained in the OPS ROOM. Some of the entries in the register would include:-</p>
                  
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 list-none text-sm">
                    {[
                      "Reporting for and off duty by personnel",
                      "Handing and taking over of duty",
                      "Movement of key personnel (after hours/holidays)",
                      "Movement of official vehicles",
                      "Removal and returning of office keys",
                      "Removal of moveable property",
                      "Removal of OPS ROOM materials (firearms, etc)",
                      "Patrols undertaken by Duty Officer (DO)",
                      "Visiting round officers reports",
                      "Mails, signals, and communications",
                      "Incident reports and public complaints",
                      "Developments impacting OPS ROOM effectiveness",
                      "Activities of the guard force",
                      "Suspect feeding, hospitalization and release",
                      "Detention orders and suspect particulars",
                      "Removal of suspects for any purpose",
                      "All inspection visits to the cell",
                      "Interaction of detainees with outsiders"
                    ].map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-ops-accent font-mono">{(i + 1).toString().padStart(2, '0')}.</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {[
                { id: 'b', icon: Users, text: "Monitoring and coordination of the activities of the Guard force" },
                { id: 'c', icon: Shield, text: "Monitoring the close Circuit television (CCTV) and other electronic gadgets" },
                { id: 'd', icon: FileText, text: "Receiving and dispatching mails, and telephone massages after working hours" },
                { id: 'e', icon: Users, text: "Care and custody of suspects and detainees" },
                { id: 'f', icon: Users, text: "Screening and monitoring of visitors to the organization" },
                { id: 'g', icon: Zap, text: "Ensuring that all electrical appliance are switched off after office hours" },
                { id: 'h', icon: Shield, text: "Checking and determining the functional states of all fire fighting equipment, security lighting, etc" },
                { id: 'i', icon: Phone, text: "Updating the contact address and telephone numbers of key functionaries" },
                { id: 'j', icon: Info, text: "Attending to such other duties as occasions may dictate" }
              ].map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-8 h-8 rounded-full bg-ops-border flex items-center justify-center text-gray-400 font-bold shrink-0">{item.id}</div>
                  <div className="flex items-center gap-3">
                    <item.icon size={18} className="text-ops-accent" />
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <Shield className="text-ops-accent" size={24} />
            OPS ROOM COMMAND
          </h3>
          <div className="bg-ops-border/20 rounded-xl p-6 border border-ops-border text-gray-300 leading-relaxed">
            <p>
              During working hours, the OPS ROOM comes under the supervision and control of the <span className="text-ops-accent font-bold">Departmental Security Officer (DSO)</span>. 
              At other times, it is controlled and supervised directly by the <span className="text-ops-accent font-bold">Duty Officer (DO)</span>, usually SIO II or SIO I in SSS. 
              The DO is assisted by an ASO or CD who is usually responsible for the detailed running of the OPS ROOM.
            </p>
            <p className="mt-4">
              Entries into the Station Dairy and Registers are ordered or authorized by him. As the <span className="text-ops-accent font-bold">Station Officer (SO)</span>, 
              he receives all complaints, messages, mails and other reports and gives orders for entries to be made in respect of them. 
              Other staff include a <span className="text-ops-accent font-bold">Writer</span> (CD or below) and Detectives (DI/DII) for dispatch assignments.
            </p>
          </div>
        </section>

        <section className="space-y-8">
          <h3 className="text-2xl font-bold text-white flex items-center gap-3">
            <BookOpen className="text-ops-accent" size={24} />
            RULES GUIDING THE USE OF STATION DIARY OR REGISTER
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 border-ops-border/50">
              <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Column Structure</h4>
              <ul className="space-y-3">
                {['Serial number', 'Time (of making the entry)', 'Reference/Cross Reference (optional)', 'Details'].map((col, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded bg-ops-accent/10 flex items-center justify-center text-ops-accent text-xs font-bold">{String.fromCharCode(97 + i)}</div>
                    <span className="text-gray-300">{col}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel p-6 border-ops-border/50">
              <h4 className="text-sm font-bold text-gray-400 uppercase mb-4 tracking-wider">Entry Methods</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li className="flex gap-2"><span className="text-ops-accent font-bold">01.</span> Serial numbers run continuously from the first day of each month.</li>
                <li className="flex gap-2"><span className="text-ops-accent font-bold">02.</span> Timing uses 24-hour service fashion (e.g., 0001 to 2359 hours).</li>
                <li className="flex gap-2"><span className="text-ops-accent font-bold">03.</span> Spacing of one line between days; otherwise, no lines skipped.</li>
              </ul>
            </div>
          </div>

          <div className="space-y-4 text-gray-300 text-sm">
            <div className="p-4 border-l-4 border-ops-accent bg-ops-accent/5">
              <p className="font-bold text-white mb-2">Details Column Protocol:</p>
              <p>Starts with a subject, vide entry or cross reference, entry serial number, full details, full names and Service Number of the writer and signature. Subject matter underlined in black; full info in different color.</p>
            </div>
            
            <div className="p-4 border-l-4 border-ops-critical bg-ops-critical/5">
              <p className="font-bold text-white mb-2">Integrity Rules:</p>
              <p>Cancellations or mutilations are not allowed. Cancellations must be in brackets with correct words neatly above. <span className="text-ops-critical font-bold">Important messages must be underlined in red ink.</span></p>
            </div>
          </div>
        </section>

        <section className="bg-ops-accent/10 rounded-2xl p-8 border border-ops-accent/20">
          <h3 className="text-xl font-bold text-white mb-4">CONCLUSION</h3>
          <p className="text-gray-300 italic leading-relaxed">
            "Ops Room is strategic to counter and internal security measures. Assignment or duty roster on Ops Room takes precedence over every other duty. 
            Negligence or poor handling attracts severe consequences. Ops Room duties require total alertness, concentration, good observation, good memory, and disciplined behaviour. 
            Every activity must be properly recorded to trace missing links in crisis situations."
          </p>
        </section>
      </div>

      <div className="bg-ops-critical/10 border border-ops-critical/20 rounded-lg p-4 flex items-center justify-center gap-3">
        <AlertCircle className="text-ops-critical" size={24} />
        <span className="text-ops-critical font-bold uppercase tracking-widest">Restricted - Official Use Only</span>
      </div>
    </div>
  );
};
