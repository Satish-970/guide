import { Component, inject, signal, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../shared/services/api.service';
import { AuthService } from '../../shared/services/auth.service';
import { BotMessage } from '../../shared/models/models';

@Component({
  selector: 'app-bot-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="bot-wrap">
    @if (open()) {
      <div class="bot-panel fade-in-up">
        <div class="bot-header">
          <div class="d-flex align-items-center gap-2">
            <div class="bot-avatar"><i class="bi bi-robot"></i></div>
            <div>
              <div class="bot-name">CityCare AI</div>
              <div class="bot-status"><span class="live-dot me-1"></span>Online</div>
            </div>
          </div>
          <button class="icon-btn" (click)="open.set(false)">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <div class="bot-messages" #msgContainer>
          @for (msg of messages(); track $index) {
            <div class="msg-row" [class.user]="msg.role==='user'">
              @if (msg.role === 'bot') {
                <div class="bot-msg-avatar"><i class="bi bi-robot"></i></div>
              }
              <div [class]="msg.role==='user' ? 'chat-bubble-user' : 'chat-bubble-bot'">
                {{msg.text}}
              </div>
            </div>
          }
          @if (typing()) {
            <div class="msg-row">
              <div class="bot-msg-avatar"><i class="bi bi-robot"></i></div>
              <div class="chat-bubble-bot chat-typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          }
        </div>

        <div class="bot-input-row">
          <input class="form-control bot-input" [(ngModel)]="input"
                 placeholder="Ask CityCare AI anything..."
                 (keyup.enter)="send()" [disabled]="typing()">
          <button class="btn btn-primary bot-send" (click)="send()" [disabled]="typing() || !input.trim()">
            <i class="bi bi-send-fill"></i>
          </button>
        </div>
      </div>
    }

    <button class="bot-fab" (click)="open.set(!open())" [class.active]="open()">
      <i class="bi" [class]="open() ? 'bi-x-lg' : 'bi-robot'"></i>
    </button>
  </div>
  `,
  styles: [`
    .bot-wrap { position: fixed; bottom: 24px; right: 24px; z-index: 1050; }
    .bot-fab {
      width: 56px; height: 56px; border-radius: 50%;
      background: var(--cc-primary); color: #fff;
      border: none; font-size: 1.4rem; cursor: pointer;
      box-shadow: 0 4px 20px rgba(15,118,110,.4);
      display: flex; align-items: center; justify-content: center;
      transition: all .2s;
    }
    .bot-fab:hover { background: var(--cc-primary-dark); transform: scale(1.05); }
    .bot-fab.active { background: var(--cc-text); }

    .bot-panel {
      position: absolute; bottom: 70px; right: 0;
      width: 360px; background: #fff;
      border-radius: 20px; box-shadow: 0 8px 40px rgba(0,0,0,.12);
      border: 1px solid var(--cc-border);
      display: flex; flex-direction: column;
      max-height: 520px; overflow: hidden;
    }
    .bot-header {
      padding: 1rem; border-bottom: 1px solid var(--cc-border);
      display: flex; align-items: center; justify-content: space-between;
    }
    .bot-avatar { width: 38px; height: 38px; border-radius: 50%; background: var(--cc-primary-light); color: var(--cc-primary); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }
    .bot-name   { font-weight: 700; font-size: 14px; }
    .bot-status { font-size: 11px; color: var(--cc-text-muted); display: flex; align-items: center; }

    .bot-messages { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: .75rem; }
    .msg-row { display: flex; align-items: flex-end; gap: .5rem; }
    .msg-row.user { flex-direction: row-reverse; }
    .bot-msg-avatar { width: 26px; height: 26px; border-radius: 50%; background: var(--cc-primary-light); color: var(--cc-primary); display: flex; align-items: center; justify-content: center; font-size: .8rem; flex-shrink: 0; }

    .bot-input-row { padding: .75rem; border-top: 1px solid var(--cc-border); display: flex; gap: .5rem; }
    .bot-input { border-radius: 99px; font-size: 13px; }
    .bot-send  { border-radius: 99px; width: 38px; height: 38px; padding: 0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  `]
})
export class BotChatComponent implements AfterViewChecked {
  @ViewChild('msgContainer') msgContainer!: ElementRef;

  private api  = inject(ApiService);
  private auth = inject(AuthService);

  open     = signal(false);
  typing   = signal(false);
  messages = signal<BotMessage[]>([
    { role:'bot', text:'Hi! I am CityCare AI. I can report emergencies, check your status, triage symptoms, and more. How can I help?', timestamp: new Date() }
  ]);
  input = '';

  ngAfterViewChecked() {
    if (this.msgContainer) {
      const el = this.msgContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    }
  }

  send() {
    const text = this.input.trim();
    if (!text || this.typing()) return;
    this.input = '';

    this.messages.update(m => [...m, { role:'user', text, timestamp: new Date() }]);
    this.typing.set(true);

    const user  = this.auth.getUser();
    const token = this.auth.getToken() || '';

    this.api.sendBotMessage(text, user?.userId || 0, user?.email || '', `Bearer ${token}`).subscribe({
      next: res => {
        this.typing.set(false);
        const reply = res.success ? res.data.reply : 'Sorry, I could not process that. Please try again.';
        this.messages.update(m => [...m, { role:'bot', text: reply, timestamp: new Date() }]);
      },
      error: () => {
        this.typing.set(false);
        this.messages.update(m => [...m, { role:'bot', text:'I am having trouble connecting right now. For emergencies, please call 108.', timestamp: new Date() }]);
      }
    });
  }
}
