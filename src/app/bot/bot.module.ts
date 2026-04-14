import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BotChatComponent } from './bot-chat/bot-chat.component';

@NgModule({
  imports: [
    CommonModule,
    BotChatComponent // Importing standalone component
  ],
  exports: [
    BotChatComponent // Exporting so it can be used where BotModule is imported
  ]
})
export class BotModule { }
