# 🛡️ Arkhron — Party Inspector — Foundry VTT

[Português (Brasil)](README.md) · [English](README-EN.md) · [Español](README-ES.md) · [Русский](README-RU.md) · [Deutsch](README-DE.md) · [Français](README-FR.md) · [Italiano](README-IT.md)

Consulte os números mais usados do grupo em D&D5e sem abrir cada ficha durante a sessão.

## ✨ Por que usar?

Tenha os dados do grupo à mão para adjudicar encontros e resolver dúvidas sem interromper a sessão.

## 🎯 Principais recursos

- 🎯 **Painel rápido** — Inspecione tokens selecionados e compare estatísticas lado a lado.
- 👥 **Painel de grupo** — Fixe personagens, adicione PCs da cena ou arraste atores do diretório.
- 📋 **Estatísticas preparadas** — Consulte PV, CA, CD de magia, deslocamentos, passivos e resistências conforme a ficha.
- ❤️ **Estado de vida ao passar o mouse** — Veja sobre o token se a criatura está ilesa, ferida, inconsciente ou morta, sem revelar os PV. O mestre escolhe se todos veem, só ele ou ninguém.
- 🎨 **Estados de vida editáveis** — Mude nomes, cores e porcentagens, e crie ou remova estados para cada tipo de ficha (personagem, NPC, veículo).
- ⚙️ **Campos configuráveis** — Escolha quais informações aparecem em cada painel.

## ⚙️ Compatibilidade

| Requisito | Versão |
| --- | --- |
| Foundry VTT | 13.341 até V14 (faixa declarada no manifesto) |
| Arkhron — Party Inspector | 0.6.0 |
| D&D5e | 5.0.4 ou superior |
| [Arkhron Hub](https://github.com/DMArkhron/Arkhron-Hub) | 0.6.0 ou superior |

## 📦 Instalação

1. Na tela inicial do Foundry, abra **Módulos Adicionais → Instalar Módulo**.
2. Cole o endereço abaixo no campo **Manifest URL**.
3. Clique em **Instalar** e aguarde o download.
4. Abra o mundo e ative o **Arkhron Hub** e o **Arkhron — Party Inspector** em **Gerenciar Módulos**.

```text
https://raw.githubusercontent.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/main/module.json
```

### Instalação manual

1. Baixe o [ZIP da versão 0.6.0](https://github.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/releases/download/v0.6.0/arkhron-party-inspector-v0.6.0.zip).
2. Com o Foundry fechado, extraia o conteúdo para `Data/modules/arkhron-party-inspector`.
3. Confira se o manifesto está em `Data/modules/arkhron-party-inspector/module.json`.
4. Abra o Foundry e ative o módulo no mundo.

## 🎮 Primeiros passos

- Abra o menu do Party Inspector no Hub como mestre ou use **Alt+P** para abrir o grupo.
- Selecione tokens para a consulta rápida ou arraste fichas para a janela do grupo.
- Use **Ficha** para abrir o ator e **Localizar** para centralizar a câmera quando ele estiver na cena.

A CD exibida é a CD geral de magia da ficha. Preferências de campos são locais, enquanto a lista do grupo é compartilhada entre mestres do mundo. Consulte a [documentação em inglês](README-EN.md). Testes: `node --test tests/*.test.mjs`.

## 🔄 Atualizações

Use **Atualizar** em **Módulos Adicionais** na tela inicial do Foundry. Confira a compatibilidade do manifesto e consulte as [releases](https://github.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/releases) quando houver notas da versão.

## 🐛 Problemas e sugestões

Abra uma [**Issue**](https://github.com/DMArkhron/Arkhron-DnD5e-Party-Inspector/issues) e inclua, quando possível:

- As versões do Foundry, do sistema de jogo e do módulo.
- Os passos para reproduzir o problema.
- Uma captura de tela ou mensagem relevante.
- Os outros módulos ativos no mundo.

## 👤 Créditos

**Desenvolvido por DM Arkhron** como módulo independente para o Foundry VTT. O estado de vida ao passar o mouse foi inspirado no [Health Estimate](https://github.com/mclemente/healthEstimate), de Matheus Clemente; nenhum código foi copiado.

## Licença

[Licença Arkhron de uso e distribuição gratuita v1.0](LICENSE)

Uso em mesas pagas e comissionadas é permitido. A venda de cópias e a cobrança pelo acesso ao módulo ou sistema exigem autorização. Os termos se aplicam aos materiais autorais de DM Arkhron. As licenças de terceiros e os termos das versões já distribuídas continuam aplicáveis.

[Português (Brasil)](LICENSE) · [English](LICENSES/Arkhron.en.md) · [Español](LICENSES/Arkhron.es.md) · [Русский](LICENSES/Arkhron.ru.md) · [Deutsch](LICENSES/Arkhron.de.md) · [Français](LICENSES/Arkhron.fr.md) · [Italiano](LICENSES/Arkhron.it.md)
