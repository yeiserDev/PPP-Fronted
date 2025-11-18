'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, User, Smile, Laugh, MessageCircle, X } from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

// Chistes pre-programados
const CHISTES = [
  "¿Por qué los programadores confunden Halloween con Navidad? Porque Oct 31 = Dec 25 🎃🎄",
  "¿Cuántos programadores se necesitan para cambiar una bombilla? Ninguno, es un problema de hardware 💡",
  "Un día le pregunté a mi computadora si podía tomar café... Respondió: 'Error 404: cafeína not found' ☕",
  "¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae bugs 🐛",
  "Mi código funcionaba perfectamente hasta que le agregué los comentarios explicando por qué funciona 📝",
  "Un bug entra a un bar, el barman dice: 'Lo siento, aquí no servimos bugs'. El bug responde: 'Pero si en producción me atendieron perfectamente' 🍺",
  "¿Por qué el desarrollador dejó de salir? Porque no tenía suficiente 'commit'-mento 💔",
  "Hay 10 tipos de personas en el mundo: los que entienden binario y los que no 😄",
  "El trabajo remoto es genial: ahora mi jefe no ve que programo en pijama 👔➡️🏡",
  "Si depurar es el proceso de eliminar bugs, entonces programar debe ser el proceso de crearlos 🐞",
  "Me encanta mi trabajo, aunque 'debugar' suena mucho mejor que 'arreglar mis errores' 🔧",
  "Un usuario reportó que encontró un bug. El desarrollador respondió: 'No es un bug, es una característica no documentada' 🎯",
  "¿Cuál es el idioma preferido de un zombie? 'Arrrrgh', digo, C++ 🧟",
  "La mejor parte de ser programador es que puedes culpar a la máquina cuando algo sale mal 🤖",
  "¿Qué le dice un bit al otro? ¿Nos vemos en el bus? 🚌"
];

const RESPUESTAS_AUTOMATICAS = {
  saludos: [
    "¡Hola! 👋 Soy tu asistente virtual. ¿Quieres que te cuente un chiste de programación?",
    "¡Hola! 😊 ¿En qué puedo ayudarte hoy? (Spoiler: solo sé contar chistes)",
    "¡Hey! 🤖 Estoy aquí para alegrarte el día con chistes. ¿Preparado?"
  ],
  chiste: [
    "¡Claro! Aquí va uno: ",
    "Deja que te cuente este: ",
    "Este te va a gustar: ",
    "Preparado para reír: ",
    "¡Ahí va! "
  ],
  ayuda: [
    "Soy un bot simple pero honesto. Solo puedo contarte chistes de programación 😄. Escribe 'chiste' o 'cuéntame un chiste' para empezar.",
    "Mi único talento es contar chistes de programadores. Pídeme uno escribiendo 'chiste'! 🎭",
    "Puedo ayudarte a reír un rato. Escribe 'chiste', 'cuéntame uno' o similar, y te contaré un chiste de programación 😊"
  ],
  desconocido: [
    "Hmm... no entendí muy bien. ¿Quieres que te cuente un chiste? 🤔",
    "Soy solo un bot que cuenta chistes 😅. Pídeme uno escribiendo 'chiste'",
    "No comprendo eso, pero puedo alegrarte con un chiste. ¿Te cuento uno? 😊"
  ],
  despedida: [
    "¡Hasta pronto! Vuelve cuando necesites reír un poco 👋",
    "¡Nos vemos! Recuerda: el código sin bugs no existe 😄",
    "¡Adiós! Que tengas un excelente día escribiendo código 🚀"
  ]
};

export default function AIChatBot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      type: 'bot',
      content: '¡Hola! 👋 Soy tu asistente virtual de ayuda. Puedo contarte chistes de programación para alegrar tu día. ¿Quieres escuchar uno? 😊',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const detectIntent = (text: string): string => {
    const lowerText = text.toLowerCase().trim();
    
    if (lowerText.match(/^(hola|hey|hi|buenos|buenas|saludos)/)) {
      return 'saludos';
    }
    if (lowerText.match(/(chiste|cuent|ríe|reir|gracioso|divertido|risa)/)) {
      return 'chiste';
    }
    if (lowerText.match(/(ayuda|help|qué puedes|que haces|cómo funciona)/)) {
      return 'ayuda';
    }
    if (lowerText.match(/(adios|adiós|bye|chao|hasta|nos vemos)/)) {
      return 'despedida';
    }
    return 'desconocido';
  };

  const generateResponse = (intent: string): string => {
    const responses = RESPUESTAS_AUTOMATICAS[intent as keyof typeof RESPUESTAS_AUTOMATICAS];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    
    if (intent === 'chiste') {
      const randomChiste = CHISTES[Math.floor(Math.random() * CHISTES.length)];
      return randomResponse + randomChiste;
    }
    
    return randomResponse;
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    // Agregar mensaje del usuario
    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simular tiempo de "pensamiento" del bot
    setTimeout(() => {
      const intent = detectIntent(inputValue);
      const botResponse = generateResponse(intent);

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: botResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 800 + Math.random() * 700); // Entre 800ms y 1500ms
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
  };

  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 hover:scale-110 flex items-center justify-center z-50 animate-bounce"
      >
        <Bot className="w-8 h-8 text-white" />
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
      </button>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border-2 border-purple-200 overflow-hidden shadow-lg">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-black text-white text-sm flex items-center space-x-2">
                <span>Asistente Virtual</span>
                <Sparkles className="w-4 h-4" />
              </h3>
              <p className="text-xs text-purple-100 flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>En línea</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsMinimized(true)}
            className="w-8 h-8 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-purple-50/30 to-white">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start space-x-2 ${
              message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            } animate-in slide-in-from-bottom duration-300`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.type === 'user'
                  ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
                  : 'bg-gradient-to-br from-purple-500 to-pink-600'
              }`}
            >
              {message.type === 'user' ? (
                <User className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-white" />
              )}
            </div>

            {/* Message Bubble */}
            <div className={`flex flex-col ${message.type === 'user' ? 'items-end' : 'items-start'} max-w-[75%]`}>
              <div
                className={`px-4 py-2.5 rounded-2xl ${
                  message.type === 'user'
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                    : 'bg-white border-2 border-purple-100 text-gray-800'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
              <span className="text-xs text-gray-400 mt-1 px-2">
                {formatTime(message.timestamp)}
              </span>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start space-x-2 animate-in slide-in-from-bottom duration-300">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white border-2 border-purple-100 px-4 py-3 rounded-2xl">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t-2 border-purple-100 p-4 bg-white">
        <div className="flex items-center space-x-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Escribe un mensaje..."
            className="flex-1 px-4 py-2.5 border-2 border-purple-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            disabled={isTyping}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => {
              setInputValue('Cuéntame un chiste');
              setTimeout(() => handleSendMessage(), 100);
            }}
            disabled={isTyping}
            className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 disabled:opacity-50"
          >
            <Laugh className="w-3.5 h-3.5" />
            <span>Cuéntame un chiste</span>
          </button>
          <button
            onClick={() => {
              setInputValue('¿En qué puedes ayudarme?');
              setTimeout(() => handleSendMessage(), 100);
            }}
            disabled={isTyping}
            className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 disabled:opacity-50"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Ayuda</span>
          </button>
        </div>
      </div>
    </div>
  );
}

