import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, ArrowLeft, Mail, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PoliticaPrivacidade: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Política de Privacidade</h1>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Lei Geral de Proteção de Dados (LGPD)
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Última atualização: {new Date().toLocaleDateString('pt-BR')}
            </p>
          </CardHeader>
          
          <CardContent>
            <ScrollArea className="h-[70vh] pr-4">
              <div className="space-y-6">
                <section>
                  <h2 className="text-lg font-semibold mb-3">1. Informações Gerais</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos 
                    suas informações pessoais em conformidade com a Lei Geral de Proteção de Dados (LGPD - Lei nº 13.709/2018).
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">2. Controlador de Dados</h2>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm"><strong>Empresa:</strong> [Nome da Empresa]</p>
                    <p className="text-sm"><strong>CNPJ:</strong> [CNPJ da Empresa]</p>
                    <p className="text-sm"><strong>Endereço:</strong> [Endereço Completo]</p>
                    <p className="text-sm"><strong>E-mail:</strong> privacidade@empresa.com</p>
                    <p className="text-sm"><strong>DPO:</strong> dpo@empresa.com</p>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">3. Dados Coletados</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-medium">Dados Pessoais:</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Nome completo</li>
                        <li>• Endereço de e-mail</li>
                        <li>• CPF/CNPJ</li>
                        <li>• Número de telefone</li>
                        <li>• Endereço residencial/comercial</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-medium">Dados Técnicos:</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Endereço IP</li>
                        <li>• Informações do navegador</li>
                        <li>• Data e hora de acesso</li>
                        <li>• Logs de atividade</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">4. Finalidades do Tratamento</h2>
                  <div className="space-y-2">
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Gestão de Relacionamento</h3>
                      <p className="text-sm text-muted-foreground">
                        Comunicação com clientes, processamento de solicitações e suporte técnico.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Cumprimento de Obrigações Legais</h3>
                      <p className="text-sm text-muted-foreground">
                        Atendimento às exigências fiscais, contábeis e regulatórias.
                      </p>
                    </div>
                    <div className="border-l-4 border-primary pl-4">
                      <h3 className="font-medium">Segurança da Informação</h3>
                      <p className="text-sm text-muted-foreground">
                        Prevenção de fraudes e proteção do sistema contra atividades maliciosas.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">5. Base Legal</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    O tratamento dos seus dados pessoais é fundamentado nas seguintes bases legais:
                  </p>
                  <ul className="text-sm text-muted-foreground ml-4 space-y-1">
                    <li>• <strong>Consentimento:</strong> Para finalidades específicas com sua autorização expressa</li>
                    <li>• <strong>Execução de contrato:</strong> Para cumprimento de obrigações contratuais</li>
                    <li>• <strong>Legítimo interesse:</strong> Para segurança e melhoria dos serviços</li>
                    <li>• <strong>Cumprimento de obrigação legal:</strong> Para atender exigências regulatórias</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">6. Compartilhamento de Dados</h2>
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                    <p className="text-sm">
                      <strong>Importante:</strong> Não compartilhamos seus dados pessoais com terceiros, 
                      exceto nas seguintes situações:
                    </p>
                    <ul className="text-sm mt-2 ml-4 space-y-1">
                      <li>• Cumprimento de ordem judicial ou legal</li>
                      <li>• Proteção dos direitos da empresa</li>
                      <li>• Prestadores de serviços sob contrato de confidencialidade</li>
                      <li>• Com seu consentimento expresso</li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">7. Armazenamento e Segurança</h2>
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-medium">Medidas de Segurança:</h3>
                      <ul className="text-sm text-muted-foreground ml-4 mt-1 space-y-1">
                        <li>• Criptografia de dados em trânsito e em repouso</li>
                        <li>• Controle de acesso baseado em perfis</li>
                        <li>• Monitoramento contínuo de segurança</li>
                        <li>• Backups regulares e seguros</li>
                        <li>• Servidores em datacenters certificados</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-medium">Tempo de Retenção:</h3>
                      <p className="text-sm text-muted-foreground">
                        Mantemos seus dados apenas pelo tempo necessário para as finalidades declaradas 
                        ou conforme exigido por lei, respeitando sempre o princípio da minimização.
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">8. Seus Direitos como Titular</h2>
                  <div className="bg-green-50 border border-green-200 p-4 rounded-lg space-y-2">
                    <p className="text-sm font-medium">Você tem os seguintes direitos garantidos pela LGPD:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div>• Confirmação da existência de tratamento</div>
                      <div>• Acesso aos dados</div>
                      <div>• Correção de dados incompletos/inexatos</div>
                      <div>• Anonimização, bloqueio ou eliminação</div>
                      <div>• Portabilidade dos dados</div>
                      <div>• Eliminação dos dados tratados com consentimento</div>
                      <div>• Informação sobre compartilhamento</div>
                      <div>• Revogação do consentimento</div>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">9. Como Exercer seus Direitos</h2>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                      Para exercer qualquer um dos seus direitos, entre em contato conosco através dos canais:
                    </p>
                    <div className="bg-muted p-4 rounded-lg space-y-2">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="text-sm"><strong>E-mail:</strong> privacidade@empresa.com</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Prazo de resposta:</strong> Até 15 dias úteis conforme Art. 19 da LGPD
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">10. Cookies e Tecnologias Similares</h2>
                  <p className="text-sm text-muted-foreground mb-2">
                    Utilizamos cookies e tecnologias similares para:
                  </p>
                  <ul className="text-sm text-muted-foreground ml-4 space-y-1">
                    <li>• Manter sua sessão ativa</li>
                    <li>• Lembrar suas preferências</li>
                    <li>• Melhorar a experiência de navegação</li>
                    <li>• Analisar o uso da plataforma</li>
                  </ul>
                  <p className="text-sm text-muted-foreground mt-2">
                    Você pode gerenciar os cookies através das configurações do seu navegador.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">11. Alterações nesta Política</h2>
                  <p className="text-sm text-muted-foreground">
                    Esta Política de Privacidade pode ser atualizada periodicamente. Sempre que houver 
                    alterações substanciais, notificaremos você através do e-mail cadastrado ou por meio 
                    de aviso em destaque na plataforma.
                  </p>
                </section>

                <section>
                  <h2 className="text-lg font-semibold mb-3">12. Autoridade Nacional de Proteção de Dados (ANPD)</h2>
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                    <p className="text-sm">
                      Em caso de dúvidas sobre o tratamento dos seus dados que não foram esclarecidas 
                      por este canal, você pode contatar a Autoridade Nacional de Proteção de Dados (ANPD):
                    </p>
                    <p className="text-sm mt-2">
                      <strong>Site:</strong> www.gov.br/anpd<br />
                      <strong>E-mail:</strong> comunicacao@anpd.gov.br
                    </p>
                  </div>
                </section>

                <section className="border-t pt-4">
                  <div className="text-center text-sm text-muted-foreground">
                    <p>Esta Política de Privacidade está em conformidade com a Lei nº 13.709/2018 (LGPD)</p>
                    <p className="mt-1">Documento gerado em {new Date().toLocaleDateString('pt-BR')}</p>
                  </div>
                </section>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};