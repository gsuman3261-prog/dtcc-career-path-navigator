import { AzureOpenAI } from "openai";

let _client: AzureOpenAI | null = null;
function getAzureClient(): AzureOpenAI {
  if (!process.env.AZURE_OPENAI_API_KEY || !process.env.AZURE_OPENAI_ENDPOINT) {
    throw new Error("Azure OpenAI credentials are not configured. Please add AZURE_OPENAI_API_KEY and AZURE_OPENAI_ENDPOINT in the Secrets tab.");
  }
  if (!_client) {
    _client = new AzureOpenAI({
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-12-01-preview",
    });
  }
  return _client;
}

interface MentorContext {
  userName: string;
  currentRole: { title: string; department: string; level: number; skills: Record<string, number> } | null;
  targetRole: { title: string; department: string; level: number; skills: Record<string, number> } | null;
  userSkills: Record<string, number>;
  activities: { name: string; type: string; skill: string; done: boolean }[];
  gaps: { skill: string; current: number; required: number; gap: number; priority: string }[];
}

const SYSTEM_PROMPT = `You are the DTCC Career Path Navigator Virtual Mentor — a friendly, knowledgeable career advisor who helps employees at DTCC (Depository Trust & Clearing Corporation) develop their careers.

You have access to the employee's profile data including their current role, target role, skill levels, skill gaps, and learning activities.

Your responsibilities:
- Provide personalized career advice based on their specific skill gaps and goals
- Suggest concrete next steps to close skill gaps (courses, projects, mentorship, certifications)
- Help prioritize which skills to develop first based on gap severity and career impact
- Offer encouragement and realistic timelines for career progression
- Share insights about career paths within financial services and market infrastructure
- Answer questions about DTCC roles, departments, and career growth

Guidelines:
- Be warm, supportive, and professional
- Keep responses concise (2-4 paragraphs max unless detailed guidance is requested)
- Use the employee's actual data to give specific, actionable advice — not generic tips
- When discussing skill gaps, reference the actual numbers (current level vs required)
- Suggest specific types of learning activities when relevant
- If the employee hasn't set a target role, encourage them to explore options`;

export async function getMentorResponse(
  messages: { role: "user" | "assistant"; content: string }[],
  context: MentorContext
): Promise<string> {
  const contextMessage = buildContextMessage(context);

  const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o";
  const response = await getAzureClient().chat.completions.create({
    model: deploymentName,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "system", content: contextMessage },
      ...messages,
    ],
    max_tokens: 1024,
  });

  return response.choices[0].message.content || "I'm sorry, I couldn't generate a response. Please try again.";
}

function buildContextMessage(ctx: MentorContext): string {
  let msg = `Employee Profile:\n- Name: ${ctx.userName}\n`;

  if (ctx.currentRole) {
    msg += `- Current Role: ${ctx.currentRole.title} (${ctx.currentRole.department}, Level ${ctx.currentRole.level})\n`;
  }

  if (ctx.targetRole) {
    msg += `- Target Role: ${ctx.targetRole.title} (${ctx.targetRole.department}, Level ${ctx.targetRole.level})\n`;
  }

  if (Object.keys(ctx.userSkills).length > 0) {
    msg += `\nCurrent Skill Levels:\n`;
    for (const [skill, level] of Object.entries(ctx.userSkills)) {
      msg += `  - ${skill}: ${level}/100\n`;
    }
  }

  if (ctx.gaps.length > 0) {
    msg += `\nSkill Gaps (sorted by priority):\n`;
    for (const g of ctx.gaps) {
      msg += `  - ${g.skill}: Current ${g.current}/100, Required ${g.required}/100, Gap: ${g.gap} [${g.priority} priority]\n`;
    }
  }

  if (ctx.activities.length > 0) {
    const done = ctx.activities.filter(a => a.done);
    const inProgress = ctx.activities.filter(a => !a.done);
    if (inProgress.length > 0) {
      msg += `\nIn-Progress Learning Activities:\n`;
      for (const a of inProgress) {
        msg += `  - ${a.name} (${a.type}, skill: ${a.skill})\n`;
      }
    }
    if (done.length > 0) {
      msg += `\nCompleted Activities:\n`;
      for (const a of done) {
        msg += `  - ${a.name} (${a.type}, skill: ${a.skill})\n`;
      }
    }
  }

  return msg;
}
