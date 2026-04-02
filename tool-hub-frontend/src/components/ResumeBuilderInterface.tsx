import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Printer, User, Briefcase, GraduationCap, Code } from "lucide-react";

const ResumeBuilderInterface: React.FC<{ toolName: string }> = ({ toolName }) => {
  const [data, setData] = useState({
    name: "John Doe",
    email: "john@example.com",
    phone: "(555) 123-4567",
    summary: "Dedicated and motivated professional with a passion for building great products.",
    experience: "Software Engineer at Tech Corp (2020 - Present)\n- Developed core features\n- Managed a team of 3 developers",
    education: "Bachelor of Science in Computer Science\nUniversity of Technology (2016-2020)",
    skills: "React, Node.js, TypeScript, Tailwind CSS, SQL"
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6 no-print">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">{toolName}</h2>
          <p className="text-sm text-muted-foreground">Fill in the details below and print as PDF</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6 no-print">
          <div className="p-4 bg-secondary/30 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Personal Info</h3>
            <div><Label>Full Name</Label><Input value={data.name} onChange={e => setData({...data, name: e.target.value})} className="mt-1"/></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Email</Label><Input value={data.email} onChange={e => setData({...data, email: e.target.value})} className="mt-1"/></div>
              <div><Label>Phone</Label><Input value={data.phone} onChange={e => setData({...data, phone: e.target.value})} className="mt-1"/></div>
            </div>
            <div>
              <Label>Professional Summary</Label>
              <Textarea value={data.summary} onChange={e => setData({...data, summary: e.target.value})} className="mt-1 min-h-[100px]"/>
            </div>
          </div>

          <div className="p-4 bg-secondary/30 rounded-xl space-y-4">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">Experience & Education</h3>
            <div>
              <Label>Work Experience</Label>
              <Textarea value={data.experience} onChange={e => setData({...data, experience: e.target.value})} className="mt-1 min-h-[120px]"/>
            </div>
            <div>
              <Label>Education</Label>
              <Textarea value={data.education} onChange={e => setData({...data, education: e.target.value})} className="mt-1 min-h-[80px]"/>
            </div>
            <div>
              <Label>Top Skills</Label>
              <Input value={data.skills} onChange={e => setData({...data, skills: e.target.value})} className="mt-1"/>
            </div>
          </div>

          <Button onClick={handlePrint} className="w-full">
            <Printer className="w-4 h-4 mr-2" />
            Print to PDF
          </Button>

          {/* Add a specific print style block so the preview prints gorgeously */}
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              .no-print {
                display: none !important;
              }
              .print-area, .print-area * {
                visibility: visible;
              }
              .print-area {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 40px !important;
                background: white !important;
                color: black !important;
                box-shadow: none !important;
              }
            }
          `}</style>
        </div>

        {/* Live Preview / Print Area */}
        <div className="print-area bg-white text-black p-8 rounded border shadow-sm h-min">
          <div className="text-center mb-8 border-b-2 border-black pb-6">
            <h1 className="text-4xl font-bold uppercase tracking-tight mb-2">{data.name}</h1>
            <p className="text-sm font-medium">{data.email} • {data.phone}</p>
          </div>

          <div className="space-y-6">
            <section>
              <h2 className="text-lg font-bold uppercase border-b border-black/20 pb-1 flex items-center gap-2 mb-3">
                <User className="w-4 h-4" /> Summary
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{data.summary}</p>
            </section>

            <section>
              <h2 className="text-lg font-bold uppercase border-b border-black/20 pb-1 flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4" /> Experience
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{data.experience}</p>
            </section>

            <section>
              <h2 className="text-lg font-bold uppercase border-b border-black/20 pb-1 flex items-center gap-2 mb-3">
                <GraduationCap className="w-4 h-4" /> Education
              </h2>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{data.education}</p>
            </section>

            <section>
              <h2 className="text-lg font-bold uppercase border-b border-black/20 pb-1 flex items-center gap-2 mb-3">
                <Code className="w-4 h-4" /> Skills
              </h2>
              <p className="text-sm leading-relaxed">{data.skills}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilderInterface;
