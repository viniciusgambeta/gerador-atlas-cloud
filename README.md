# Gerador

Estúdio que roda no seu computador para criar **imagens, vídeos, áudios e modelos 3D** com os modelos do [Atlas Cloud](https://www.atlascloud.ai), com um **Lab** para testar a fundo as funções novas do Nano Banana 3 (camadas, SVG editável, recortes, mapas). Você escolhe os modelos, escreve o que quer e compara os resultados lado a lado, numa linha do tempo.

Ele também funciona como **servidor MCP**: o Claude e o ChatGPT instalados no seu computador conseguem gerar pelo Gerador, a seu pedido.

- Sem login e sem instalar pacotes: só precisa do Node.js.
- Tudo o que você gera fica numa pasta do seu computador.
- Você paga só o que usar no Atlas Cloud, direto para eles. O custo de cada geração aparece na tela.

## Instalar

Você precisa de três coisas: um computador com Windows ou Mac, o Node.js e uma conta no Atlas Cloud com saldo.

1. **Baixe o Gerador.** Nesta página, clique no botão verde **Code** e depois em **Download ZIP**. Extraia o arquivo numa pasta que você vá manter (por exemplo, `Documentos\Gerador`).
2. **Instale o Node.js.** Entre em https://nodejs.org, baixe a versão **LTS** e instale com as opções padrão.
3. **Abra o Gerador.** Dê dois cliques em **`Abrir Gerador.bat`** (Windows) ou **`Abrir Gerador.command`** (Mac). O navegador abre em `http://localhost:7777`.
4. **Cole a sua API key.** Crie a chave em https://www.atlascloud.ai/console/api-keys e cole na tela de Configurações, que abre sozinha na primeira vez.

Dicas:

- **Atalho na área de trabalho (Windows):** clique com o botão direito em `Abrir Gerador.bat` → *Enviar para* → *Área de trabalho (criar atalho)*.
- **Aviso do Windows na primeira vez:** se aparecer "O Windows protegeu o computador", clique em *Mais informações* → *Executar assim mesmo*.
- **No Mac:** se o arquivo não abrir com dois cliques, clique com o botão direito → *Abrir*.

No Windows o Gerador roda em segundo plano: a janela preta aparece por um instante e fecha sozinha, e ele continua ligado mesmo com a aba do navegador fechada. Para desligar, use **Configurações → Encerrar**. No Mac ele roda na janela do Terminal; feche a janela para desligar.

## Usar

No topo do painel há cinco abas. As quatro primeiras funcionam do mesmo jeito: escolha os modelos, escreva o pedido e aperte **Gerar** (`Ctrl + Enter`).

### Imagens

- **Texto → imagem**: escreva o prompt e gere.
- **Com referência**: adicione uma ou mais imagens (clicar, arrastar ou colar com `Ctrl + V`) para editar uma imagem, manter um personagem ou seguir um estilo.
- **Biblioteca de referências**: guarde as imagens que você usa sempre (um rosto, um produto, um estilo). Para guardar, clique no marcador que aparece sobre uma referência do painel, ou envie imagens em **Configurações → Biblioteca de referências**. Para usar, clique no botão de marcador ao lado das referências: as imagens aparecem em colunas, cada uma na proporção dela, e o botão no canto de cada uma amplia. Nada entra na biblioteca sozinho.
- **Proporção e qualidade**: cada modelo usa o valor mais próximo do que ele aceita.
- **No visualizador** (clique na imagem): cortar e ajustar, **aumentar a resolução**, **tirar o fundo**, usar como referência, levar para um vídeo.

### Vídeos

| Modo | O que faz | O que precisa |
|---|---|---|
| **Texto** | cria o vídeo só com o prompt | prompt |
| **Imagem** | anima uma imagem | imagem inicial; a final é opcional |
| **Referência** | usa imagens e vídeos de personagem, objeto, estilo ou movimento | imagens, vídeos ou os dois |
| **Editar** | altera um vídeo existente pelo prompt | um vídeo; imagens de apoio são opcionais |
| **Estender** | continua um vídeo existente | um vídeo |

- **Duração**: livre, dentro do que cada modelo aceita. Quando um modelo vai usar outro valor, isso aparece embaixo do controle. O botão **Auto** deixa a duração por conta do modelo (ou do vídeo de referência, quando há um); sem vídeo de referência, o valor no botão Gerar aparece com `até`, porque o Atlas Cloud cota a duração mais longa.
- **Edição pelo modo Referência**: alguns modelos (Seedance 2.5) só editam um vídeo de referência se o resultado seguir a proporção e a duração dele. Se o modelo recusar o pedido por isso, o Gerador refaz o envio sozinho com esses ajustes e avisa no resultado.
- **Cortar um vídeo de entrada**: clique na miniatura para escolher onde o trecho começa e termina. Precisa do **ffmpeg** instalado (`winget install ffmpeg` no Windows).
- **No visualizador**: editar, estender e **aumentar a resolução**.

### Áudio

| Modo | O que faz |
|---|---|
| **Fala** | lê um texto com a voz que você escolher. O painel de vozes tem busca, filtros e amostra de cada voz; dá para mudar a velocidade e indicar o idioma |
| **Música** | cria uma música a partir de uma descrição. A letra é opcional, e há a opção só instrumental |
| **Efeitos** | cria um efeito sonoro ou um som ambiente, com duração e opção de loop |
| **Transcrever** | passa um áudio (ou o áudio de um vídeo) para texto |

- **Texto longo na Fala**: cada modelo aguenta um tanto de texto por pedido (no ElevenLabs v4, cerca de 2.400 caracteres, e 4.000 no v4 Turbo: acima disso a conexão do Atlas Cloud com o ElevenLabs pode cair antes de o áudio ficar pronto). Quando o texto passa disso, o Gerador divide em partes no fim de um parágrafo ou de uma frase, gera cada uma e junta tudo num áudio só. Uma marcação de entonação no começo do texto, como `[tom calmo]`, é repetida em cada parte. O custo é a soma das partes.
- **Voz clonada**: há dois caminhos, os dois no painel de vozes. Nos modelos **ElevenLabs v4**, cole o ID de uma voz do ElevenLabs, inclusive uma que você clonou no site deles (o Atlas Cloud não cria o clone, só usa o ID). No **Seed Audio 1.0**, envie de 5 a 30 segundos de uma voz e o modelo fala o seu texto imitando a amostra.
- **Vídeo falante**: em qualquer áudio gerado, o botão de filme pede uma foto (ou um vídeo) e cria um vídeo em que a pessoa fala aquele áudio. O resultado aparece na aba Vídeos.

### 3D

| Modo | O que faz | O que você envia |
|---|---|---|
| **Texto** | cria o modelo 3D só com o prompt | nada além do texto |
| **Imagem** | cria o modelo a partir de uma foto do objeto | a imagem da frente; costas, esquerda e direita são opcionais |

- **Várias vistas**: só a frente é obrigatória. Os modelos que aceitam mais de uma imagem (HI3D e Meshy) usam as outras vistas para não ter de adivinhar o que a foto não mostra. Quem aceita uma só usa a da frente, e o resultado avisa.
- **Opções de cada modelo**: embaixo dos modelos aparece um bloco **Opções** para cada um escolhido, só com o que aquele modelo tem: textura, materiais PBR, quantidade de polígonos, resolução, formato do arquivo, semente. O que você não mexer fica no padrão do modelo. Opção que depende de outra (por exemplo, a topologia só vale com "Refazer a malha" ligado) fica apagada até valer.
- **Preço**: nos modelos 3D o valor muda bastante de um para outro (de centavos a alguns dólares) e com as opções. O botão Gerar mostra sempre a cotação do Atlas Cloud para aquele pedido exato.
- **Ver o resultado**: clique no modelo para abrir o visualizador. Arraste para girar, use a roda do mouse para aproximar e Shift (ou o botão direito) para arrastar. **Forma** mostra o modelo sem textura e **Malha** mostra as linhas dos polígonos. Ao lado ficam os números da malha e todos os arquivos para baixar.
- **Formatos**: o visualizador abre arquivos GLB, que é o padrão de todos os modelos. Se você pedir só FBX, OBJ, STL ou USDZ, o arquivo é guardado para baixar e abrir em outro programa.
- **A partir de uma imagem gerada**: na janela de uma imagem, o botão do cubo leva essa imagem para a aba 3D.
- **Imagem no formato certo**: cada modelo aceita certos formatos e tamanhos de imagem (o Meshy só JPG e PNG; o Hunyuan 3D Rapid até 4,5 MB). O Gerador converte a imagem sozinho antes de enviar, em vez de o modelo recusar o pedido.
- **Rigging e animação**: o Atlas Cloud não oferece para esses modelos. O que existe é a pose em A ou em T do Meshy e a malha de quadriláteros (Meshy e Tripo), que preparam o personagem para ser animado em outro programa.

### Lab

Bancada de testes do **Nano Banana 3**, o modelo de imagem do Google que entende a imagem em partes. Em vez de escolher modelos, aqui você escolhe uma **função**; cada uma traz um texto explicando o que faz, como usar e dicas, e o botão **Guia** abre a explicação completa (o modelo, as funções, as opções e como o custo é calculado).

| Função | O que faz | O que você envia |
|---|---|---|
| **Camadas** | separa uma imagem pronta em fundo reconstruído + elementos em PNG transparente | a imagem; se quiser, a descrição de 3 a 6 camadas, do fundo para a frente |
| **SVG** | cria uma arte em SVG com camadas e texto editável, mais uma prévia em PNG | o prompt; imagens de referência são opcionais |
| **Recortar** | isola objetos, cada um num PNG transparente | a imagem e o que recortar: lista de objetos, marcação na imagem ou descrição |
| **Mapas** | devolve um mapa alinhado com a imagem: objetos por cor, profundidade ou normais | a imagem e o tipo de mapa |
| **Criar** | texto para imagem com tudo do modelo: até 8k, de 8:1 a 1:8, fundo transparente, busca na web | o prompt |
| **Editar** | edita só o que você apontar: pelo prompt, rabiscando ou pintando uma máscara | até 14 imagens (a primeira é a editada) e o prompt |
| **Misturar** | gera a partir de imagens, trechos de vídeo (arquivo ou YouTube) e PDFs ao mesmo tempo | pelo menos uma referência e o prompt |
| **Ampliar** | aumenta a resolução para 2k, 4k ou 8k | até 14 imagens |

- **Camadas em dois modelos**: além do Nano Banana 3 (3 a 6 camadas do tamanho da imagem), a função roda no **Seedream** (5.5, 5.0 Pro e 5.0 Flash), que corta em quantos pedaços precisar e entrega cada um recortado, com nome, posição e, se você ligar, o texto lido. Dá para refazer o mesmo pedido no outro modelo pelo botão de refazer com outro.
- **Visualizador de camadas**: clique numa parte da imagem para escolher a camada, arraste para mover, ligue e desligue cada uma, veja a pilha afastada em 3D e compare com a original. **Tudo (.zip)** baixa as camadas numeradas na ordem de empilhar, com um `camadas.json` das posições; **Montagem** baixa um PNG do que está na tela.
- **Visualizador de SVG**: reescreva os textos e troque as cores sem gerar de novo, esconda camadas e baixe o SVG alterado ou um PNG. O arquivo passa por uma limpeza antes de aparecer (scripts e links externos são removidos).
- **Mapas**: compare com a original por uma divisória, sobreponha com transparência ou veja só o mapa. No mapa de objetos, clique numa cor para tirar a máscara daquele objeto; **Editar só isto** leva a foto e a máscara para a função Editar.
- **Pincel**: em Editar, **Pintar máscara** trava tudo o que ficar sem tinta e **Rabiscar** desenha por cima da imagem para mostrar onde mudar. Em Recortar, **Marcar na imagem** aponta o alvo. O Gerador entrega a máscara no tamanho e no formato que o modelo exige.
- **Opções**: resolução, raciocínio, busca na web e por imagens, fundo e leitura das entradas aparecem conforme a função. Passe o mouse no nome de cada opção para ver o que ela faz. O que você não mexer fica no padrão do modelo.
- **Custo**: o Nano Banana 3 é cobrado pelo uso. O botão mostra a previsão do Atlas Cloud para aquele pedido, e o valor cobrado aparece no resultado depois. Cada camada, cada recorte e cada imagem ampliada conta como uma imagem; 8k custa cerca de dez vezes o 1k, e cada trecho de vídeo soma bastante.
- **A partir de uma imagem gerada**: na janela de uma imagem, o botão do frasco leva essa imagem para o Lab.

### Na linha do tempo

| Ação | Como |
|---|---|
| Buscar uma geração antiga | campo **Buscar no histórico**, no topo |
| Ver o prompt | clicar em **Prompt** |
| Refazer, ou refazer com outro modelo | botões à direita de cada geração |
| Levar de volta para o painel e ajustar | lápis |
| Usar só um modelo | duplo clique no modelo |
| Apagar | lixeira, e confirmar no segundo clique |

- **Modelos**: a lista vem ao vivo do Atlas Cloud. Em **Configurações** você liga os que quer ver em cada aba.
- **Custo antes de gerar**: o valor no botão Gerar vem de uma consulta ao Atlas Cloud para aquele pedido exato (modelo, qualidade, resolução, duração). A consulta não gera nem cobra nada. Com `≈` na frente, é uma estimativa: acontece nos modelos cobrados por uso (o Atlas só sabe o valor final depois) ou quando a consulta falha e vale a tabela de preços.
- **Custo depois de gerar**: cada resultado mostra o valor que o Atlas cobrou. Ele costuma informar esse valor alguns segundos depois de entregar o resultado; até lá aparece a previsão com `≈`, que é corrigida sozinha.
- **Em reais**: em **Configurações → Moeda dos valores** dá para ver tudo em dólar (o padrão), em reais ou nos dois. A conversão usa a cotação comercial do dia, consultada em serviços abertos; ao recarregar o saldo, o cartão ainda cobra IOF e taxas.

## Conectar ao Claude e ao ChatGPT (MCP)

MCP é o jeito de um assistente de IA usar um programa do seu computador. Com o Gerador conectado, você pede no chat "gere uma imagem de…" e o assistente gera pelo Gerador, com os modelos e o saldo que você definiu.

### O jeito fácil

1. Abra o Gerador e vá em **Configurações → Agentes de IA**.
2. Clique em **Conectar agora**. Ele procura os assistentes instalados e se registra neles.
3. **Feche o assistente por completo e abra de novo.** No Claude Desktop, feche pelo ícone perto do relógio (*Sair*), não só a janela.
4. Teste com um pedido assim: *"liste os modelos de imagem do Gerador e gere um gato astronauta no mais barato"*.

Sem abrir o Gerador, dá no mesmo: dois cliques em **`Conectar agentes.bat`** (Windows) ou **`Conectar agentes.command`** (Mac).

### Onde funciona

| Assistente | Funciona? |
|---|---|
| Claude Desktop (app instalado) | sim |
| Claude Code | sim |
| ChatGPT para desktop e Codex | sim |
| Cursor | sim |
| ChatGPT ou Claude **no navegador** | não: no navegador eles só alcançam serviços na internet, não programas do seu computador |

### O que o assistente consegue fazer

| Ferramenta | O que faz |
|---|---|
| `listar_modelos` | lista os modelos ligados, com preço, vozes e o que cada um aceita |
| `gerar_imagem` | gera imagens, com ou sem imagens de referência |
| `gerar_video` | gera, edita ou estende vídeos, nos cinco modos da aba Vídeos |
| `gerar_audio` | fala (com voz da lista, voz pelo ID ou clonada de um áudio), música, efeito sonoro ou transcrição |
| `gerar_3d` | gera um modelo 3D a partir de texto ou de até quatro vistas de um objeto, com as opções de cada modelo |
| `consultar_geracao` | acompanha uma geração e devolve o caminho dos arquivos e o custo |
| `listar_geracoes` | lista as gerações recentes, para reaproveitar um resultado |
| `ver_saldo` | mostra o saldo e quanto os assistentes já gastaram hoje |

O que o assistente gera aparece na linha do tempo, marcado com o nome dele.

### O que fica sob o seu controle

- **Limites de gasto**: um valor máximo por geração e outro por dia (o padrão é US$ 3 e US$ 15). Acima disso o Gerador recusa e explica ao assistente.
- **Modelos**: o assistente só usa os modelos que você ligou nas Configurações.
- **Liga e desliga**: uma chave nas Configurações corta o acesso de todos os assistentes.
- **Só no seu computador**: o Gerador não aceita pedidos de outros sites nem de outras máquinas.

### Conectar à mão

O botão **Conectar agora** faz exatamente isto. Só é preciso seguir à mão se você usa outro assistente ou prefere conferir. Troque `CAMINHO` pela pasta onde o Gerador está (o caminho completo aparece em Configurações → Agentes de IA → *Conectar outro agente à mão*).

**Claude Desktop**: *Configurações → Desenvolvedor → Editar configuração* abre o arquivo `claude_desktop_config.json`. Acrescente:

```json
{
  "mcpServers": {
    "gerador": { "command": "node", "args": ["CAMINHO\\mcp.js"] }
  }
}
```

**ChatGPT para desktop e Codex**: no arquivo `config.toml` da pasta `.codex`, dentro da sua pasta de usuário, acrescente no fim:

```toml
[mcp_servers.gerador]
command = "node"
args = ["CAMINHO\\mcp.js"]
```

**Claude Code**:

```
claude mcp add --scope user gerador -- node "CAMINHO\mcp.js"
```

**Outros assistentes**: os que iniciam um comando usam `node "CAMINHO\mcp.js"`; os que conectam por endereço usam `http://localhost:7777/mcp` (nesse caso o Gerador precisa estar aberto).

### Se não funcionar

| O que acontece | O que fazer |
|---|---|
| O assistente não mostra o Gerador | feche o assistente por completo e abra de novo; depois confira em Configurações → Agentes de IA se a chave está ligada |
| "Node não encontrado" | instale o Node.js LTS e conecte de novo |
| O assistente diz que passou do limite | aumente o limite em Configurações → Agentes de IA |
| O assistente diz que o modelo não está ligado | ligue o modelo em Configurações, na aba certa (imagens, vídeos ou áudio) |
| Para desconectar | apague a entrada `gerador` do arquivo de configuração do assistente. O conector guarda uma cópia do arquivo original ao lado dele, terminada em `.antes-do-gerador` |

## Onde ficam as coisas

Tudo fica na pasta `data/`, dentro da pasta do Gerador:

- `data/images/`, `data/videos/`, `data/audio/`, `data/models3d/` e `data/lab/`: o que foi gerado, separado por dia
- `data/refs/`: imagens, vídeos, áudios e PDFs que você enviou como entrada
- `data/config.json`: sua API key e suas escolhas
- `data/db.json`: o histórico da linha do tempo
- `data/gerador.log`: mensagens do app quando ele roda em segundo plano

**Não compartilhe a pasta `data/`**: ela tem a sua API key. Para passar o Gerador a outra pessoa, mande o link desta página.

Para atualizar o Gerador, baixe a versão nova e copie a sua pasta `data/` para dentro dela.

## Para quem quer mexer no código

O Gerador é um servidor Node.js sem dependências e uma página em JavaScript puro.

| Arquivo | O que tem |
|---|---|
| `server.js` | o servidor: rotas, fila de gerações, arquivos |
| `lib/atlas.js` | as chamadas à API do Atlas Cloud |
| `lib/mapper.js`, `lib/vmapper.js`, `lib/amapper.js`, `lib/dmapper.js` | leem o schema de cada modelo de imagem, vídeo, áudio e 3D e montam o pedido |
| `lib/labmapper.js` | as funções do Lab: quais modelos têm cada uma, o que cada schema pede e o pedido de cada função |
| `lib/meshfile.js`, `lib/audjoin.js` | reconhecem os arquivos 3D (e abrem os que vêm em .zip) e juntam os áudios de uma fala longa |
| `lib/tools.js` | ferramentas de um clique: aumentar resolução, tirar fundo, vídeo falante |
| `lib/mcp.js`, `lib/agent.js`, `mcp.js` | o servidor MCP, as ferramentas dos assistentes e a ponte por linha de comando |
| `conectar-agentes.js` | registra o Gerador nos assistentes instalados |
| `public/` | a tela: `app.js` (imagens e base), `video.js`, `audio.js`, `tresd.js` (aba 3D), `viewer3d.js` (visualizador de GLB em WebGL), `lab.js` (painel do Lab), `labview.js` (visualizadores de camadas, SVG, recortes e mapas, e o pincel), `app.css` |

Para rodar em outra porta: `PORT=8080 node server.js`.

## Licença

[MIT](LICENSE). Você pode usar, copiar, adaptar e redistribuir o Gerador, inclusive em projetos comerciais, desde que mantenha o aviso de direitos autorais.
