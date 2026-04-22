# CAMU - Landing Page de Mobilidade Urbana

> **O seu carro chegou.** O novo app de mobilidade urbana que conecta você ao seu destino sem cancelamentos surpresa e com preço justo.

O CAMU é um projeto de landing page de alta conversão para o pré-lançamento de um aplicativo de mobilidade urbana. A página foi desenvolvida com foco na captura de leads (Lista VIP), dividindo o público entre **passageiros** e **motoristas**. O design utiliza uma estética *Dark Mode* premium combinada com *Glassmorphism* e um mapa interativo no fundo para criar uma imersão de ponta ("Uber-like").

## 🚀 Tecnologias Utilizadas

Este projeto foi construído utilizando tecnologias modernas e eficientes, sem depender de frameworks pesados para o front-end, garantindo alta performance de carregamento:

- **HTML5**: Estrutura semântica e SEO otimizado.
- **CSS Vanilla**: Estilização altamente customizada, variáveis CSS, animações avançadas (*fade-ins*, *pulses*) e design responsivo.
- **JavaScript (ES6+)**: Lógica de interação da página, submissão de formulários e manipulação do DOM.
- **Canvas API**: Renderização de um mapa dinâmico de cidade interativo (`cityMap.js`) no fundo (Hero section).
- **Vite**: Ferramenta de build extremamente rápida, provendo servidor de desenvolvimento local com HMR (Hot Module Replacement) e empacotamento otimizado para produção.

## ✨ Funcionalidades Principais

- **Animações de Entrada (Fade-in)**: Elementos surgem suavemente conforme o usuário realiza o scroll na página, aumentando o engajamento visual.
- **Background Interativo (Canvas)**: O `cityMap.js` desenha uma cidade e o movimento de carros proceduralmente para imergir o visitante na temática de mobilidade.
- **Formulário de Captura "Lista VIP"**: Validação no front-end para captação de Nome Completo, E-mail, WhatsApp e Perfil (Motorista ou Passageiro).
- **Custom Cursor**: Cursor personalizado acompanhado de um aro estilizado (efeito *trailing*) para tornar a navegação única.
- **Estética Dark Mode**: Elementos de vidro (Glassmorphism), cores neon sutis e alto contraste que transmitem a ideia de tecnologia e sofisticação.

## 🛠️ Como Executar o Projeto Localmente

Siga as instruções abaixo para rodar o projeto na sua máquina:

1. **Pré-requisitos**: Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.
2. **Instalação das dependências**:
   No terminal, navegue até a raiz do projeto e execute:
   ```bash
   npm install
   ```
3. **Iniciando o servidor de desenvolvimento**:
   ```bash
   npm run dev
   ```
   O Vite iniciará o servidor e fornecerá um link local (geralmente `http://localhost:5173/`).
4. **Gerando o build de produção**:
   ```bash
   npm run build
   ```
   Isso criará a pasta `/dist` com os arquivos estáticos otimizados.

## 📁 Estrutura Básica do Projeto

```text
CAMU/
├── public/              # Ativos estáticos públicos (ex: favicon, logo.png)
├── src/                 # (Se aplicável) Scripts adicionais e recursos
├── index.html           # Arquivo principal da aplicação e estrutura de componentes
├── style.css            # Folha de estilos central e design system
├── main.js              # Script principal e gerenciamento de interações da UI
├── cityMap.js           # Lógica do mapa em Canvas
├── package.json         # Dependências e scripts do Node/Vite
└── vite.config.js       # (Se presente) Configurações customizadas do Vite
```
