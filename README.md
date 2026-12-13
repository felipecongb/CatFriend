<div align="center">

# Aeres Little

Um gatinho de pelúcia que acompanha seu dia no canto da tela.

<img src="docs/gatinho.webp" width="384" alt="Gatinho laranja acenando e lavando o rosto sobre um teclado lilás">

**[Baixar para macOS (.dmg)](https://github.com/felipecongb/aeres-little/releases/latest/download/Aeres-Little.dmg)** · **[Baixar para Windows (.zip)](https://github.com/felipecongb/aeres-little/releases/latest/download/Aeres-Little-Windows.zip)**

[Ver a animação em 60 fps](https://github.com/felipecongb/aeres-little/releases/latest/download/Aeres-Little.mp4) · [Todas as versões](https://github.com/felipecongb/aeres-little/releases) · [Licença MIT](LICENSE)

</div>

O Aeres Little vive sobre as janelas do computador. Ele pode acompanhar o ponteiro, digitar com as patinhas e tirar uma soneca quando você faz uma pausa. O painel em português permite mudar a pelagem, vestir acessórios e ajustar o ritmo de cada gesto. O aplicativo funciona localmente, sem conta ou servidor.

## Instalação

### macOS 13 ou mais recente

O mesmo pacote funciona em Macs com Apple Silicon e Intel.

1. [Baixe o DMG](https://github.com/felipecongb/aeres-little/releases/latest/download/Aeres-Little.dmg) e abra o arquivo. O disco não pede senha.
2. Arraste **Aeres Little** para **Aplicativos** e ejete o disco.
3. Abra **Aeres Little** em Aplicativos. Dê dois cliques no corpo do gato para ver o painel.

O app tem assinatura local (ad hoc) e não foi notarizado pela Apple. O macOS pode bloquear a primeira abertura. Também é possível [compilar o aplicativo localmente](#desenvolvimento-e-testes).

### Windows 10 ou 11 de 64 bits

[Baixe o ZIP](https://github.com/felipecongb/aeres-little/releases/latest/download/Aeres-Little-Windows.zip), extraia a pasta inteira e abra **Aeres Little.exe**. Mantenha a pasta `app` ao lado do executável. O pacote inclui o runtime .NET e requer Microsoft Edge WebView2. O executável não tem assinatura de distribuição. A versão 1.3 foi compilada para Windows, mas ainda não foi testada em um PC.

Os [códigos SHA-256](https://github.com/felipecongb/aeres-little/releases/latest/download/SHA256.txt) permitem conferir a integridade dos arquivos baixados.

## Usar na mesa

- O mascote aparece no canto inferior direito. Segure na cabeça para fazer carinho. Arraste pelo corpo ou pelo teclado para mudar de posição. A posição fica salva no computador.
- No Mac, dê dois cliques no corpo do gato ou use **Abrir painel** no menu da patinha. No Windows, clique com o botão direito no gato ou no ícone da bandeja e escolha **Personalizar**. **Só o gato** fecha o painel e devolve o mascote à mesa.
- No Mac, marque **Abrir ao iniciar sessão** no menu da patinha se quiser que ele volte ao ligar o computador. Para fechar o programa por completo, use **Encerrar Aeres Little**.
- Para acompanhar o teclado e os botões do mouse fora da janela, marque **Acompanhar teclado e mouse**. No Mac, autorize o Aeres Little em **Ajustes do Sistema → Privacidade e Segurança → Monitoração de Entrada**, se solicitado. Encerre e reabra o app se o sistema pedir. A animação do ponteiro e o carinho funcionam sem essa autorização. Desmarque a opção a qualquer momento.

| Ação | macOS | Windows |
|---|---|---|
| Deixar os cliques atravessarem o gato ou desbloquear | ⌘ ⌥ L | Ctrl + Alt + L |
| Ativar ou desligar o modo privado | ⌘ ⌥ P | Ctrl + Alt + P |

Os atalhos afetam o aplicativo instalado. O menu do sistema funciona mesmo se outro aplicativo já tiver reservado um atalho. Para gravar com chroma key, ative **Fundo verde para transmissão** e capture a janela do gato.

## Painel do gato

A aba **Movimento** mostra a prévia ao vivo. As alterações são salvas automaticamente. Você pode combinar os controles de ritmo, altura das patinhas, força dos chutinhos e balanço da cauda ou partir de **Tranquilo**, **Curioso** e **Brincalhão**. O botão de restaurar dessa aba só redefine as preferências de movimento e de soneca.

- **Digitar** anima as patas sem enviar teclas para o computador. A digitação rápida dá pequenos impulsos às pernas do gato.
- **Acenar** mostra as almofadinhas de uma pata. Na mesa, toque na ponta da cauda do gato de pelúcia.
- **Cócegas** faz o gato sorrir e chutar alternadamente. Na mesa, toque em um dos pés traseiros.
- **Amassar** alterna a pressão das patas da frente, como quando um gato amassa pãozinho. No estilo Pelúcia, toque na pata da frente à direita da tela.
- **Banho** faz o gato lamber a patinha e passá-la duas vezes pelo rosto. No estilo Pelúcia, toque na pata da frente à esquerda da tela.
- **Alongar** estica as patas e faz o gato bocejar. **Dormir** e **Acordar** permitem testar a soneca.
- Com **Gestos espontâneos** ativo, o gato pode acenar, tomar banho ou amassar pãozinho nos intervalos de trabalho. Mover o ponteiro ou digitar interrompe o gesto automático. Desligar a opção mantém os botões de teste disponíveis.
- Em **Ajustes**, escolha o estilo, a fluidez, a exibição da tecla pressionada e as opções da área de trabalho. Para mudar a pelagem e os acessórios, use **Aparência**.

## Aparência e interação

- O estilo inicial é **Pelúcia**, com olhos de botão, pelo curto e volume sem contorno. Em **Ajustes → Estilo**, também estão disponíveis **Ilustrado** e **Clássico**. A opção **Textura de pelos** liga e desliga os fios. Os pelos são desenhados uma vez para cada parte do corpo e acompanham a pose.
- Há 15 pelagens, 13 acessórios em Pelúcia, um editor com oito cores e perfis locais. Itens que ocupam a mesma região da cabeça ou do pescoço se alternam. Em **Cores e pelúcias**, escolha entre Azul com fones, Menta com brotinho, Tangerina com bolso e Lilás com cachecol. Use **Meus visuais** para dar um nome e salvar a combinação.
- Pressione teclas simultâneas, mova o ponteiro para perto dos olhos e role a roda do mouse. O gato se distrai e adormece depois de um período de inatividade. Para testar, abra **Como usar → Testar soneca** e digite.
- O teclado desenhado é compacto, em posições QWERTY. O mapa aproxima teclas de função e do teclado numérico. O estado físico é consultado por quadro e toques muito curtos podem não aparecer. Um programa em tela cheia exclusiva pode cobrir a janela.

## Privacidade

O acompanhamento de outros aplicativos começa desligado. Quando ligado, as posições físicas pressionadas são usadas em memória para animar as patas. As dicas de tecla aparecem brevemente. O modo privado envia ao desenho somente o lado da pata, sem destacar a tecla. Ative-o antes de digitar informações sensíveis ou compartilhar sua tela. O movimento do cursor orienta os olhos. O aplicativo salva somente preferências, posições da janela e perfis nomeados. A interface não faz requisições de rede.

As preferências ficam em `com.aeres.little` no macOS e em `%LOCALAPPDATA%\Aeres Little` no Windows. A prévia tem preferências separadas no navegador e reage apenas à página aberta.

## Desenvolvimento e testes

Use Node.js 22 ou superior. As fontes Nunito e Caveat já estão em `app/fonts` com suas licenças. Para abrir apenas a prévia, use `npm start` e acesse [a página local](http://127.0.0.1:5173). A página também pode ser aberta diretamente em `app/index.html`. Os botões de download esperam os arquivos ZIP em `dist`.

```sh
npm ci
npm test
npm run build
```

- **macOS** — Use Xcode com Swift e o SDK do macOS 14 ou mais recente. `npm run build:mac` gera o app universal e o ZIP. `bash scripts/test-mac.sh` abre uma instância temporária separada, simula uma posição internamente, verifica o desenho no Canvas, a transparência, a janela flutuante e o painel. Não solicita autorização para monitorar a digitação.
- **DMG** — Instale o [dmgbuild](https://pypi.org/project/dmgbuild/) 1.6.5 no Mac e execute `npm run build:dmg`. O comando compila o aplicativo e monta o disco em modo de leitura para conferir a assinatura, as duas arquiteturas e o atalho de Aplicativos. O resultado fica em `dist/Aeres-Little.dmg`.

  ```sh
  python3 -m venv .build/dmg-env
  .build/dmg-env/bin/python -m pip install dmgbuild==1.6.5
  DMGBUILD="$PWD/.build/dmg-env/bin/dmgbuild" npm run build:dmg
  ```

- **Windows** — Use o SDK .NET 10 e acesso ao NuGet para a primeira compilação. No Windows, `npm run build` gera o pacote x64. Em um Mac com dotnet no PATH, use `npm run build:win` com Bash e zip.
- **Vídeo** — `npm run preview` usa FFmpeg com libx264 para gerar a prévia de 22 segundos a 60 quadros por segundo em `dist`. O vídeo mostra o mesmo gato do início ao fim usando o código de animação do app com eventos simulados.
- **Fontes** — O comportamento fica em `app/model.js`, as formas em `app/draw.js`, a pelúcia em `app/plush.js`, a textura dos dois estilos anteriores em `app/fur.js` e a reprodução em `app/player.js`. Os aplicativos Swift/AppKit e C#/WPF usam a mesma interface local.


## Licença e créditos

O código e a arte original do Aeres Little são distribuídos sob a [licença MIT](LICENSE). A animação é desenhada em Canvas e foi inspirada nos comportamentos da [demonstração pública do LittleOne](https://xiaozhilittleone.com/).

As fontes [Nunito](app/fonts/nunito-LICENSE.txt) e [Caveat](app/fonts/caveat-LICENSE.txt) mantêm a SIL Open Font License 1.1. O pacote Windows inclui a licença e os avisos do Microsoft WebView2. As dependências mantêm suas próprias licenças.
