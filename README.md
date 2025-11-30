RAT Matrix - Gerador de Relatórios de Atendimento Técnico
!Matrix Rain

Uma aplicação web front-end para técnicos de campo, com uma interface inspirada no filme The Matrix. Desenvolvida para otimizar a criação e o compartilhamento de Relatórios de Atendimento Técnico (RAT) diretamente do celular ou computador.

✨ Funcionalidades
Interface Temática: Estilo "Matrix" com fundo animado de chuva digital para uma experiência imersiva.
Geração de Relatórios: Crie relatórios completos em formato PDF (com imagens) e TXT.
Registro Fotográfico: Faça upload de imagens com pré-visualização direto no formulário (etiquetas de equipamentos, instalações, etc.).
Geolocalização: Capture as coordenadas GPS da caixa de atendimento e do local do cliente com um clique.
Integração com WhatsApp:
Envie o relatório de texto completo para um número pré-definido.
Envie uma mensagem de solicitação de ativação para o NOC com dados pré-formatados (S/N de ONU, Roteador, etc.).
Formulário Detalhado: Campos específicos para serviços de telecomunicações (FTTH, Backbone), incluindo seriais de equipamentos e lista de materiais.
Responsivo: Funciona em desktops e dispositivos móveis para uso em campo.
💻 Tecnologias Utilizadas
HTML5
CSS3 (com Variáveis, Grid e Flexbox)
JavaScript (ES6+)
html2pdf.js para a geração de PDFs a partir do HTML.
🚀 Como Usar
Este projeto não requer um servidor ou build. Basta abrir o arquivo principal em um navegador moderno.

Clone ou baixe este repositório:
bash
git clone https://github.com/seu-usuario/site-RAT.git
Navegue até a pasta do projeto.
Abra o arquivo index.html no seu navegador de preferência (Google Chrome, Firefox, etc.).
🔧 Personalização
Para adaptar o projeto às suas necessidades, você pode alterar facilmente os dados fixos diretamente no arquivo script.js:

Número de WhatsApp (NOC e Relatórios): Procure pelos comentários // **IMPORTANTE**: Altere o número de WhatsApp de destino aqui. e altere a variável whatsappNumber.

Email de Destino: Na função do botão openEmailBtn, altere a variável emailTo para o endereço de email desejado.

👤 Autor
Desenvolvido por Valter Moraes.

Contato WhatsApp: 55 47 8928-4337
